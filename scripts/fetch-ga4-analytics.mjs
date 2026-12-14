import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const PROPERTY_ID = process.env.GA4_PROPERTY_ID || '342062426';
const KEY_PATH = process.env.GA4_KEY_PATH || path.resolve(process.cwd(), 'secrets', 'ga4-key.json');
const OUTPUT_DIR = path.resolve(process.cwd(), 'data', 'analytics');
const LEADS_PATH = path.resolve(process.cwd(), 'data', 'leads.json');
const DEFAULT_SERVICE_ACCOUNT_EMAIL = 'ga4-analytics-reporter@lead-generation-tool-79c91.iam.gserviceaccount.com';
const RETRYABLE_HTTP_STATUS = new Set([408, 429, 500, 502, 503, 504]);
const AI_SOURCE_RE = /(?:chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|grok\.com|x\.ai|meta\.ai|you\.com|ai-assistant)/i;

function base64UrlEncode(str) {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function writeFileAtomic(filePath, content) {
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { rawBody: text.slice(0, 400) };
  }
}

async function fetchWithRetry(url, options = {}, { retries = 3, timeoutMs = 15000 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(timeoutMs)
      });
      if (!RETRYABLE_HTTP_STATUS.has(res.status) || attempt === retries) {
        return res;
      }
      const retryAfterSec = Number(res.headers.get('retry-after'));
      const delayMs = Number.isFinite(retryAfterSec) && retryAfterSec > 0
        ? Math.min(retryAfterSec * 1000, 10000)
        : Math.min(500 * Math.pow(2, attempt) + Math.floor(Math.random() * 250), 8000);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    } catch (err) {
      lastErr = err;
      if (attempt === retries) throw err;
      const delayMs = Math.min(500 * Math.pow(2, attempt) + Math.floor(Math.random() * 250), 8000);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastErr;
}

async function getSyncedEpochSeconds() {
  const localNow = Math.floor(Date.now() / 1000);
  const endpoints = [
    'https://oauth2.googleapis.com/token',
    'https://analyticsdata.googleapis.com/'
  ];
  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, { method: 'HEAD', signal: AbortSignal.timeout(8000) });
      const srvDate = res.headers.get('date');
      if (srvDate) {
        const parsed = Date.parse(srvDate);
        if (!Number.isNaN(parsed)) {
          const syncedEpoch = Math.floor(parsed / 1000);
          return { syncedEpoch, clockDriftSeconds: syncedEpoch - localNow };
        }
      }
    } catch {
      // Try next endpoint or fall back to local clock
    }
  }
  return { syncedEpoch: localNow, clockDriftSeconds: 0 };
}

async function getAccessToken(keyFilePath) {
  if (!fs.existsSync(keyFilePath)) {
    throw new Error(`Service account key not found at ${keyFilePath}`);
  }
  const key = JSON.parse(fs.readFileSync(keyFilePath, 'utf8'));
  const { syncedEpoch: now, clockDriftSeconds } = await getSyncedEpochSeconds();

  const header = { alg: 'RS256', typ: 'JWT' };
  const claimSet = {
    iss: key.client_email,
    scope: 'https://www.googleapis.com/auth/analytics.readonly',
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

  const res = await fetchWithRetry('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    })
  });

  const data = await parseJsonSafe(res);
  if (!res.ok || !data?.access_token) {
    throw new Error(`Token exchange failed (HTTP ${res.status}): ${JSON.stringify(data)}`);
  }
  return {
    accessToken: data.access_token,
    clockDriftSeconds,
    serviceAccountEmail: key.client_email || DEFAULT_SERVICE_ACCOUNT_EMAIL
  };
}

async function runGA4Report(token, requestBody) {
  const url = `https://analyticsdata.googleapis.com/v1beta/properties/${PROPERTY_ID}:runReport`;
  const res = await fetchWithRetry(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    const errorMsg = data?.error?.message || data?.rawBody || `HTTP ${res.status}`;
    const errorStatus = data?.error?.status || 'UNKNOWN';
    const err = new Error(`GA4 API error: ${errorMsg}`);
    err.status = res.status;
    err.code = errorStatus;
    throw err;
  }
  return data;
}

function loadLeadsSummary() {
  try {
    if (!fs.existsSync(LEADS_PATH)) return { totalLeads: 0, pipelineValue: 0, recentLeads: [] };
    const raw = fs.readFileSync(LEADS_PATH, 'utf8');
    const leads = JSON.parse(raw);
    if (!Array.isArray(leads)) return { totalLeads: 0, pipelineValue: 0, recentLeads: [] };
    const validLeads = leads.filter(l => l && !l.isSpam);
    let pipeline = 0;
    for (const lead of validLeads) {
      if (lead.estimatedTotal) {
        const val = parseFloat(String(lead.estimatedTotal).replace(/[^0-9.]/g, ''));
        if (!Number.isNaN(val)) pipeline += val;
      }
    }
    return {
      totalLeads: validLeads.length,
      pipelineValue: Math.round(pipeline),
      recentLeads: validLeads.slice(0, 5)
    };
  } catch {
    return { totalLeads: 0, pipelineValue: 0, recentLeads: [] };
  }
}

export async function fetchFullAnalytics({ sendPushAlert = false } = {}) {
  console.log(`[GA4 ENGINE] Initializing analytics run for Property ID: ${PROPERTY_ID}...`);
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const leadsSummary = loadLeadsSummary();
  const { accessToken: token, clockDriftSeconds, serviceAccountEmail } = await getAccessToken(KEY_PATH);
  console.log(`[GA4 ENGINE] Scoped OAuth token minted (clockDrift=${clockDriftSeconds}s).`);

  // 1. Core KPIs (Last 7 Days vs Prior 7 Days)
  console.log('[GA4 ENGINE] Querying KPI overview...');
  const kpiData = await runGA4Report(token, {
    dateRanges: [
      { startDate: '7daysAgo', endDate: 'today', name: 'current_period' },
      { startDate: '14daysAgo', endDate: '8daysAgo', name: 'previous_period' }
    ],
    metrics: [
      { name: 'activeUsers' },
      { name: 'sessions' },
      { name: 'screenPageViews' },
      { name: 'averageSessionDuration' },
      { name: 'bounceRate' }
    ]
  });

  // 2. Traffic Acquisition Channels & AI Assistants (ChatGPT)
  console.log('[GA4 ENGINE] Querying Acquisition Channels & AI Citations...');
  const channelData = await runGA4Report(token, {
    dateRanges: [{ startDate: '28daysAgo', endDate: 'today' }],
    dimensions: [
      { name: 'sessionDefaultChannelGroup' },
      { name: 'sessionSourceMedium' }
    ],
    metrics: [
      { name: 'sessions' },
      { name: 'activeUsers' },
      { name: 'screenPageViews' }
    ],
    orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
    limit: 20
  });

  // 3. Top Visited Pages
  console.log('[GA4 ENGINE] Querying Top Content & Pages...');
  const pageData = await runGA4Report(token, {
    dateRanges: [{ startDate: '28daysAgo', endDate: 'today' }],
    dimensions: [
      { name: 'pageTitle' },
      { name: 'pagePath' }
    ],
    metrics: [
      { name: 'screenPageViews' },
      { name: 'activeUsers' },
      { name: 'userEngagementDuration' }
    ],
    orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
    limit: 20
  });

  // 4. Geographic Distribution (Metro Atlanta & US)
  console.log('[GA4 ENGINE] Querying Geographic distribution...');
  const geoData = await runGA4Report(token, {
    dateRanges: [{ startDate: '28daysAgo', endDate: 'today' }],
    dimensions: [
      { name: 'city' },
      { name: 'region' },
      { name: 'country' }
    ],
    metrics: [
      { name: 'activeUsers' },
      { name: 'sessions' }
    ],
    orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
    limit: 20
  });

  // 5. High-Intent Conversion Events by Source & Campaign
  console.log('[GA4 ENGINE] Querying Conversion Events by source/campaign...');
  const conversionData = await runGA4Report(token, {
    dateRanges: [{ startDate: '28daysAgo', endDate: 'today' }],
    dimensions: [
      { name: 'eventName' },
      { name: 'sessionSourceMedium' },
      { name: 'sessionCampaignName' }
    ],
    dimensionFilter: {
      filter: {
        fieldName: 'eventName',
        inListFilter: {
          values: ['quote_calculated', 'phone_call_click', 'click_to_call', 'schedule_click', 'sms_quote_click', 'generate_lead', 'form_submit']
        }
      }
    },
    metrics: [
      { name: 'eventCount' },
      { name: 'totalUsers' }
    ],
    orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }],
    limit: 50
  });

  // Save live raw snapshot
  const nowIso = new Date().toISOString();
  const rawSnapshot = {
    retrievedAt: nowIso,
    propertyId: PROPERTY_ID,
    clockDriftSeconds,
    kpis: kpiData,
    channels: channelData,
    topPages: pageData,
    geo: geoData,
    conversionEvents: conversionData
  };

  const liveSnapshotPath = path.join(OUTPUT_DIR, 'snapshot-live.json');
  writeFileAtomic(liveSnapshotPath, JSON.stringify(rawSnapshot, null, 2));
  console.log(`[GA4 ENGINE] Saved live snapshot to ${liveSnapshotPath}`);

  // Format KPI metrics by explicit dateRange name (GA4 does not guarantee row index order)
  const kpiRows = kpiData.rows || [];
  const curRow = kpiRows.find((r) => r.dimensionValues?.[0]?.value === 'current_period') || kpiRows[0];
  const prevRow = kpiRows.find((r) => r.dimensionValues?.[0]?.value === 'previous_period')
    || (kpiRows.length > 1 && kpiRows[1] !== curRow ? kpiRows[1] : null);

  const curMetricValues = curRow?.metricValues || [];
  const prevMetricValues = prevRow?.metricValues || [];
  const curUsers = parseInt(curMetricValues[0]?.value || '0', 10) || 0;
  const curSessions = parseInt(curMetricValues[1]?.value || '0', 10) || 0;
  const curViews = parseInt(curMetricValues[2]?.value || '0', 10) || 0;
  const avgDuration = Math.round(parseFloat(curMetricValues[3]?.value || '0') || 0);
  const bounceRatePct = Math.round((parseFloat(curMetricValues[4]?.value || '0') || 0) * 1000) / 10;

  const prevUsers = parseInt(prevMetricValues[0]?.value || '0', 10) || 0;
  const prevSessions = parseInt(prevMetricValues[1]?.value || '0', 10) || 0;
  const prevViews = parseInt(prevMetricValues[2]?.value || '0', 10) || 0;

  const calcGrowth = (curr, prev) => {
    if (!prev || prev === 0) return curr === 0 ? '0.0%' : '+100.0% (from 0)';
    const pctNum = ((curr - prev) / prev) * 100;
    const formatted = Math.abs(pctNum) < 0.05 ? '0.0' : pctNum.toFixed(1);
    return pctNum >= 0 ? `+${formatted}%` : `${formatted}%`;
  };

  // Format Channels
  const channelRows = channelData.rows || [];
  const channelLines = channelRows.map(row => {
    const group = row.dimensionValues?.[0]?.value || 'Unknown';
    const sourceMedium = row.dimensionValues?.[1]?.value || '';
    const sessions = row.metricValues?.[0]?.value || '0';
    const users = row.metricValues?.[1]?.value || '0';
    const isAi = AI_SOURCE_RE.test(sourceMedium);
    const badge = isAi ? ' [AI Search Engine Citation]' : '';
    return `- **${group}** (${sourceMedium}${badge}): **${sessions} sessions**, ${users} active users`;
  });

  // Format Pages
  const pageRows = pageData.rows || [];
  const pageLines = pageRows.slice(0, 10).map((row, idx) => {
    const title = row.dimensionValues?.[0]?.value || 'Untitled';
    const pPath = row.dimensionValues?.[1]?.value || '/';
    const views = row.metricValues?.[0]?.value || '0';
    const users = row.metricValues?.[1]?.value || '0';
    return `${idx + 1}. **${title}** (\`${pPath}\`): **${views} views**, ${users} users`;
  });

  // Format Geo
  const geoRows = geoData.rows || [];
  const geoLines = geoRows.slice(0, 10).map(row => {
    const city = row.dimensionValues?.[0]?.value || '(not set)';
    const region = row.dimensionValues?.[1]?.value || '';
    const country = row.dimensionValues?.[2]?.value || '';
    const sessions = row.metricValues?.[1]?.value || '0';
    return `- **${city}${region ? ', ' + region : ''}** (${country}): **${sessions} sessions**`;
  });

  const convRows = conversionData.rows || [];
  const convLines = convRows.slice(0, 15).map(row => {
    const evt = row.dimensionValues?.[0]?.value || 'unknown';
    const src = row.dimensionValues?.[1]?.value || '(none)';
    const camp = row.dimensionValues?.[2]?.value || '(not set)';
    const cnt = row.metricValues?.[0]?.value || '0';
    const usrs = row.metricValues?.[1]?.value || '0';
    return `- **${evt}** (${src} | ${camp}): **${cnt} events** across ${usrs} users`;
  });

  const generatedAt = new Date().toLocaleString('en-US', {
    timeZone: 'America/New_York',
    dateStyle: 'full',
    timeStyle: 'long'
  });

  const briefing = [
    `# Executive Analytics Briefing | Foresight Home Inspections`,
    `**Reporting Timestamp**: ${generatedAt}`,
    `**Property ID**: ${PROPERTY_ID} (foresight home inspections - GA4)`,
    `**Live Stream Connection**: 100% OPERATIONAL (Direct Google Analytics Data API)`,
    ``,
    `---`,
    ``,
    `## 1. Executive Performance Metrics (Last 7 Days vs Prior Period)`,
    `- **Active Users**: **${curUsers} users** (${calcGrowth(curUsers, prevUsers)} vs prior 7 days)`,
    `- **Total Sessions**: **${curSessions} sessions** (${calcGrowth(curSessions, prevSessions)} vs prior 7 days)`,
    `- **Screen Page Views**: **${curViews} views** (${calcGrowth(curViews, prevViews)} vs prior 7 days)`,
    `- **Average Session Duration**: **${avgDuration} seconds** (Bounce Rate: ${bounceRatePct}%)`,
    `- **Verified Lead Inbound Pipeline**: **$${leadsSummary.pipelineValue.toLocaleString()}** across **${leadsSummary.totalLeads} qualified inquiries**`,
    ``,
    `---`,
    ``,
    `## 2. Real-Time Acquisition Channels & AI Citations (Last 28 Days)`,
    channelLines.length > 0 ? channelLines.join('\n') : `No channel data recorded yet.`,
    ``,
    `---`,
    ``,
    `## 3. Top Visited Surfaces & High-Intent Routes`,
    pageLines.length > 0 ? pageLines.join('\n') : `No page data recorded yet.`,
    ``,
    `---`,
    ``,
    `## 4. Top Geographic Demand Hubs`,
    geoLines.length > 0 ? geoLines.join('\n') : `No geo data recorded yet.`,
    ``,
    `---`,
    ``,
    `## 5. High-Intent Conversion Events by Source (Last 28 Days)`,
    convLines.length > 0 ? convLines.join('\n') : `No conversion events recorded yet.`,
    ``,
    `---`,
    ``,
    `## 6. System Health & Autonomous Monitoring`,
    `The dedicated service account (\`${serviceAccountEmail}\`) is actively synchronized (OAuth server clock drift: ${clockDriftSeconds}s). Scheduled background runs will automatically update this briefing every Monday at 9:00 AM ET.`
  ].join('\n');

  const reportFile = path.join(OUTPUT_DIR, 'executive-analytics-briefing.md');
  writeFileAtomic(reportFile, briefing);
  console.log(`[GA4 ENGINE] Live executive report written to ${reportFile}`);

  if (sendPushAlert) {
    try {
      const pushTitle = `LIVE GA4 TRAFFIC: ${curUsers} USERS (${curSessions} SESSIONS)`;
      const pushBody = [
        'Live Foresight GA4 Synchronization:',
        `Users: ${curUsers} (${calcGrowth(curUsers, prevUsers)})`,
        `Sessions: ${curSessions}`,
        `Page Views: ${curViews}`,
        `Pipeline: $${leadsSummary.pipelineValue.toLocaleString()} (${leadsSummary.totalLeads} leads)`
      ].join('\n');

      await fetch('https://ntfy.sh/fores-antigravity-alerts-77', {
        method: 'POST',
        signal: AbortSignal.timeout(10000),
        headers: {
          'Title': pushTitle,
          'Priority': 'default',
          'Tags': 'chart_with_upwards_trend,bar_chart,satellite',
          'Click': 'https://www.fhinspectionsatl.com/dashboard',
          'Content-Type': 'text/plain; charset=utf-8'
        },
        body: Buffer.from(pushBody, 'utf8')
      });
      console.log('[GA4 ENGINE] Smartphone push notification sent to ntfy.sh/fores-antigravity-alerts-77');
    } catch (pushErr) {
      console.warn('[GA4 ENGINE] Push notification warning:', pushErr.message);
    }
  }

  return {
    success: true,
    curUsers,
    curSessions,
    curViews,
    avgDuration,
    bounceRatePct,
    leadsSummary
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fetchFullAnalytics({ sendPushAlert: process.argv.includes('--push') })
    .then(() => {
      console.log('[GA4 ENGINE] Live run completed successfully.');
      process.exitCode = 0;
    })
    .catch(err => {
      console.error('[GA4 ENGINE] Live run failed:', err);
      process.exitCode = 1;
    });
}
