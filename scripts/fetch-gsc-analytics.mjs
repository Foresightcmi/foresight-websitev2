import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const KEY_PATH = path.resolve(process.cwd(), 'secrets', 'ga4-key.json');
const OUTPUT_DIR = path.resolve(process.cwd(), 'data', 'analytics');
const SERVICE_ACCOUNT_EMAIL = 'ga4-analytics-reporter@lead-generation-tool-79c91.iam.gserviceaccount.com';
const API_BASE = 'https://searchconsole.googleapis.com/webmasters/v3';

function base64UrlEncode(str) {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getSyncedUnixSeconds() {
  try {
    const res = await fetch('https://oauth2.googleapis.com/token', { method: 'HEAD' });
    const dateHeader = res.headers.get('date');
    if (dateHeader) {
      const parsed = Date.parse(dateHeader);
      if (!Number.isNaN(parsed)) {
        return Math.floor(parsed / 1000);
      }
    }
  } catch {
    // Fall back to local system clock if HEAD probe fails
  }
  return Math.floor(Date.now() / 1000);
}

async function getAccessToken(keyFilePath, scopes) {
  if (!fs.existsSync(keyFilePath)) {
    throw new Error(`Service account key not found at ${keyFilePath}`);
  }
  const key = JSON.parse(fs.readFileSync(keyFilePath, 'utf8'));
  const now = await getSyncedUnixSeconds();

  const header = { alg: 'RS256', typ: 'JWT' };
  const claimSet = {
    iss: key.client_email,
    scope: scopes.join(' '),
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedClaimSet = base64UrlEncode(JSON.stringify(claimSet));
  const signatureInput = `${encodedHeader}.${encodedClaimSet}`;

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signatureInput);
  signer.end();
  const signature = signer.sign(key.private_key);
  const encodedSignature = base64UrlEncode(signature);

  const jwt = `${signatureInput}.${encodedSignature}`;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(`Token exchange failed: ${JSON.stringify(data)}`);
  }
  return data.access_token;
}

export async function fetchGSCAnalytics() {
  console.log('[GSC ENGINE] Initializing Search Console synchronization...');
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const token = await getAccessToken(KEY_PATH, ['https://www.googleapis.com/auth/webmasters.readonly']);
  console.log('[GSC ENGINE] Scoped OAuth token minted successfully.');

  // 1. List sites to identify verified property and any linked platform properties
  const sitesRes = await fetch(`${API_BASE}/sites`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const sitesData = await sitesRes.json();
  const siteEntries = sitesData.siteEntry || [];

  if (siteEntries.length === 0) {
    console.log('[GSC ENGINE] No verified site property found yet for service account.');
    console.log(`[GSC ENGINE] Please add '${SERVICE_ACCOUNT_EMAIL}' in Google Search Console Settings > Users and permissions.`);
    return {
      success: false,
      isLive: false,
      reason: 'USER_PERMISSION_PENDING',
      serviceAccountEmail: SERVICE_ACCOUNT_EMAIL
    };
  }

  // Pick primary web property; track any additional verified platform properties (YouTube/IG/TikTok/X)
  const primaryEntry = siteEntries.find((e) => e.siteUrl && e.siteUrl.includes('fhinspectionsatl.com')) || siteEntries[0];
  const siteUrl = primaryEntry.siteUrl;
  const extraPlatformEntries = siteEntries.filter((e) => e.siteUrl && e.siteUrl !== siteUrl);
  console.log(`[GSC ENGINE] Found verified property: ${siteUrl} (+${extraPlatformEntries.length} extra/platform properties)`);

  // Calculate 28-day window (Search Console data usually has a 2-3 day lag)
  const today = new Date();
  const end = new Date(today);
  end.setDate(end.getDate() - 3);
  const start = new Date(today);
  start.setDate(start.getDate() - 31);

  const formatDate = (d) => d.toISOString().split('T')[0];
  const startDateStr = formatDate(start);
  const endDateStr = formatDate(end);

  // 2. Query Search Analytics for Top Queries
  const queryUrl = `${API_BASE}/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`;
  const queryRes = await fetch(queryUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      startDate: startDateStr,
      endDate: endDateStr,
      dimensions: ['query'],
      rowLimit: 5000
    })
  });

  const queryData = await queryRes.json();

  // 3. Query Top Pages
  const pageRes = await fetch(queryUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      startDate: startDateStr,
      endDate: endDateStr,
      dimensions: ['page'],
      rowLimit: 500
    })
  });

  const pageData = await pageRes.json();

  // 3b. Query x Page for core "home inspect..." queries (city scoreboard + cannibalization check)
  const qpRes = await fetch(queryUrl, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      startDate: startDateStr,
      endDate: endDateStr,
      dimensions: ['query', 'page'],
      dimensionFilterGroups: [{ filters: [{ dimension: 'query', operator: 'contains', expression: 'inspect' }] }],
      rowLimit: 25000
    })
  });
  const qpData = await qpRes.json();
  fs.writeFileSync(path.join(OUTPUT_DIR, 'gsc-query-page-latest.json'), JSON.stringify({
    retrievedAt: new Date().toISOString(), siteUrl, dateRange: { startDate: startDateStr, endDate: endDateStr }, rows: qpData.rows || []
  }, null, 2), 'utf8');
  console.log(`[GSC ENGINE] Saved ${(qpData.rows || []).length} query x page rows`);

  // 3c. Dec 2026 Generative AI (AI Mode / AI Overviews) & Multimodal pulls
  // Per Google's Dec 9, 2026 API spec, query dimension and position metric are unsupported for scope='generativeAi'.
  async function safeSearchAnalytics(targetSiteUrl, payload, label) {
    try {
      const targetUrl = `${API_BASE}/sites/${encodeURIComponent(targetSiteUrl)}/searchAnalytics/query`;
      const res = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        console.warn(`[GSC ENGINE] ${label} returned HTTP ${res.status}: ${JSON.stringify(data).slice(0, 240)}`);
        return [];
      }
      return data.rows || [];
    } catch (err) {
      console.warn(`[GSC ENGINE] ${label} failed: ${err.message}`);
      return [];
    }
  }

  const generativeAiWebPages = await safeSearchAnalytics(
    siteUrl,
    { startDate: startDateStr, endDate: endDateStr, type: 'web', scope: 'generativeAi', dimensions: ['page'], rowLimit: 500 },
    'generativeAi_web_pages'
  );
  const webMultimodalPages = await safeSearchAnalytics(
    siteUrl,
    { startDate: startDateStr, endDate: endDateStr, type: 'webMultimodal', dimensions: ['page'], rowLimit: 500 },
    'webMultimodal_pages'
  );
  const generativeAiMultimodalPages = await safeSearchAnalytics(
    siteUrl,
    { startDate: startDateStr, endDate: endDateStr, type: 'webMultimodal', scope: 'generativeAi', dimensions: ['page'], rowLimit: 500 },
    'generativeAi_multimodal_pages'
  );

  const platformProperties = [];
  for (const entry of extraPlatformEntries) {
    const platRows = await safeSearchAnalytics(
      entry.siteUrl,
      { startDate: startDateStr, endDate: endDateStr, type: 'web', scope: 'generativeAi', dimensions: ['page'], rowLimit: 100 },
      `platform_genAi_${entry.siteUrl}`
    );
    platformProperties.push({
      siteUrl: entry.siteUrl,
      permissionLevel: entry.permissionLevel || null,
      generativeAiRows: platRows
    });
  }

  const sumRows = (rows) => {
    const clicks = rows.reduce((acc, r) => acc + (r.clicks || 0), 0);
    const impressions = rows.reduce((acc, r) => acc + (r.impressions || 0), 0);
    return {
      rowCount: rows.length,
      clicks,
      impressions,
      ctr: impressions > 0 ? clicks / impressions : 0
    };
  };

  const genAiWebTotals = sumRows(generativeAiWebPages);
  const multimodalTotals = sumRows(webMultimodalPages);
  const genAiMultimodalTotals = sumRows(generativeAiMultimodalPages);

  const zeroClickHighImpressionAiPages = [...generativeAiWebPages]
    .filter((r) => (r.clicks || 0) === 0 && (r.impressions || 0) > 0)
    .sort((a, b) => (b.impressions || 0) - (a.impressions || 0))
    .slice(0, 25);

  const genAiSnapshot = {
    retrievedAt: new Date().toISOString(),
    siteUrl,
    dateRange: { startDate: startDateStr, endDate: endDateStr },
    totals: {
      generativeAiWeb: genAiWebTotals,
      webMultimodal: multimodalTotals,
      generativeAiMultimodal: genAiMultimodalTotals,
      connectedPlatformProperties: platformProperties.length
    },
    generativeAiWebPages,
    webMultimodalPages,
    generativeAiMultimodalPages,
    zeroClickHighImpressionAiPages,
    platformProperties
  };

  const genAiPath = path.join(OUTPUT_DIR, 'gsc-generative-ai-latest.json');
  fs.writeFileSync(genAiPath, JSON.stringify(genAiSnapshot, null, 2), 'utf8');
  console.log(
    `[GSC ENGINE] Saved AI/Multimodal snapshot to ${genAiPath} ` +
    `(genAiWeb=${generativeAiWebPages.length}, multimodal=${webMultimodalPages.length}, genAiMultimodal=${generativeAiMultimodalPages.length}, platforms=${platformProperties.length})`
  );

  // Save raw snapshot
  const rawSnapshot = {
    retrievedAt: new Date().toISOString(),
    siteUrl,
    dateRange: { startDate: startDateStr, endDate: endDateStr },
    queries: queryData.rows || [],
    pages: pageData.rows || [],
    generativeAi: {
      totals: genAiSnapshot.totals,
      topAiPages: generativeAiWebPages.slice(0, 25),
      zeroClickHighImpressionAiPages
    }
  };

  const gscSnapshotPath = path.join(OUTPUT_DIR, 'gsc-snapshot-latest.json');
  fs.writeFileSync(gscSnapshotPath, JSON.stringify(rawSnapshot, null, 2), 'utf8');
  console.log(`[GSC ENGINE] Saved raw GSC snapshot to ${gscSnapshotPath}`);

  // Format executive briefing
  const generatedAt = new Date().toLocaleString('en-US', {
    timeZone: 'America/New_York',
    dateStyle: 'full',
    timeStyle: 'short'
  });

  const queryRows = queryData.rows || [];
  const topQueriesLines = queryRows.slice(0, 15).map((row, idx) => {
    const q = row.keys[0];
    const clicks = row.clicks;
    const impressions = row.impressions;
    const ctr = (row.ctr * 100).toFixed(1);
    const pos = row.position.toFixed(1);
    return `${idx + 1}. **"${q}"** - ${clicks} clicks, ${impressions} impressions, CTR: ${ctr}%, Avg Position: ${pos}`;
  });

  // Striking distance opportunities (Position 4.0 to 18.0 with highest impressions)
  const strikingDistance = queryRows
    .filter(r => r.position >= 4.0 && r.position <= 20.0)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 10)
    .map((row, idx) => {
      const q = row.keys[0];
      const imp = row.impressions;
      const pos = row.position.toFixed(1);
      return `${idx + 1}. **"${q}"** (Avg Pos: ${pos}, Impressions: ${imp}) - High-priority on-page optimization target`;
    });

  const topAiLines = [...generativeAiWebPages]
    .sort((a, b) => (b.clicks || 0) - (a.clicks || 0) || (b.impressions || 0) - (a.impressions || 0))
    .slice(0, 10)
    .map((row, idx) => {
      const p = row.keys[0];
      const clicks = row.clicks || 0;
      const impressions = row.impressions || 0;
      const ctr = ((row.ctr || 0) * 100).toFixed(1);
      return `${idx + 1}. **${p}** - ${clicks} clicks, ${impressions} impressions, CTR: ${ctr}%`;
    });

  const zeroClickAiLines = zeroClickHighImpressionAiPages.slice(0, 10).map((row, idx) => {
    const p = row.keys[0];
    return `${idx + 1}. **${p}** - 0 clicks, ${row.impressions || 0} AI impressions`;
  });

  const multimodalLines = [...webMultimodalPages]
    .sort((a, b) => (b.impressions || 0) - (a.impressions || 0))
    .slice(0, 10)
    .map((row, idx) => {
      const p = row.keys[0];
      const pos = typeof row.position === 'number' ? `, Avg Pos: ${row.position.toFixed(1)}` : '';
      return `${idx + 1}. **${p}** - ${row.clicks || 0} clicks, ${row.impressions || 0} impressions${pos}`;
    });

  const briefing = [
    `# Executive Google Search Console Briefing | Foresight Home Inspections`,
    `**Reporting Timestamp**: ${generatedAt} (EST)`,
    `**Verified Property**: ${siteUrl}`,
    `**Window**: ${startDateStr} to ${endDateStr}`,
    ``,
    `---`,
    ``,
    `## 1. Top Search Queries Driving Clicks & Visibility`,
    topQueriesLines.length > 0 ? topQueriesLines.join('\n') : `No query data returned for this window.`,
    ``,
    `---`,
    ``,
    `## 2. Striking Distance Opportunities (Page 1-2 Quick Wins)`,
    strikingDistance.length > 0
      ? strikingDistance.join('\n')
      : `No striking distance keywords detected in this sample.`,
    ``,
    `---`,
    ``,
    `## 3. Generative AI (AI Mode / AI Overviews) & Multimodal Visibility`,
    `- **AI Web Totals**: ${genAiWebTotals.clicks} clicks, ${genAiWebTotals.impressions} impressions, CTR: ${(genAiWebTotals.ctr * 100).toFixed(2)}% (${genAiWebTotals.rowCount} pages)`,
    `- **Web Multimodal Totals**: ${multimodalTotals.clicks} clicks, ${multimodalTotals.impressions} impressions (${multimodalTotals.rowCount} pages)`,
    `- **AI Multimodal Totals**: ${genAiMultimodalTotals.clicks} clicks, ${genAiMultimodalTotals.impressions} impressions (${genAiMultimodalTotals.rowCount} pages)`,
    `- **Connected Platform Properties**: ${platformProperties.length}`,
    ``,
    `### Top Generative AI Landing Pages`,
    topAiLines.length > 0 ? topAiLines.join('\n') : `No generative AI page rows returned for this window.`,
    ``,
    `### Top 0-Click High-Impression AI Pages (CTR Optimization Candidates)`,
    zeroClickAiLines.length > 0 ? zeroClickAiLines.join('\n') : `No 0-click AI impression pages in this window.`,
    ``,
    `### Multimodal Search Pages`,
    multimodalLines.length > 0 ? multimodalLines.join('\n') : `No multimodal search rows returned for this window.`,
    ``,
    `---`,
    ``,
    `## 4. Autonomous Action Plan`,
    `- Use striking distance queries to adjust title tags, H1/H2 headings, and internal links (after any active core update cooldown ends).`,
    `- Identify queries with high impressions but low CTR to test high-converting title hooks.`
  ].join('\n');

  const reportPath = path.join(OUTPUT_DIR, 'executive-gsc-briefing.md');
  fs.writeFileSync(reportPath, briefing, 'utf8');
  console.log(`[GSC ENGINE] Executive GSC briefing generated at ${reportPath}`);

  return {
    success: true,
    isLive: true,
    siteUrl,
    queriesCount: queryRows.length,
    generativeAiWebPages: generativeAiWebPages.length,
    webMultimodalPages: webMultimodalPages.length,
    generativeAiMultimodalPages: generativeAiMultimodalPages.length,
    platformProperties: platformProperties.length
  };
}

if (process.argv[1] && process.argv[1].endsWith('fetch-gsc-analytics.mjs')) {
  fetchGSCAnalytics()
    .then(res => {
      console.log('[GSC ENGINE] Run finished:', res.isLive ? 'LIVE DATA RETRIEVED' : 'AWAITING USER PERMISSION');
      process.exit(0);
    })
    .catch(err => {
      console.error('[GSC ENGINE] Fatal error:', err);
      process.exit(1);
    });
}
