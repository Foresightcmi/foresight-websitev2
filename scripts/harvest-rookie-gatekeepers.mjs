import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const B2B_PATH = path.join(ROOT_DIR, 'data', 'b2b-referral-partners.json');
const UNSUB_PRIMARY = path.join(ROOT_DIR, 'data', 'unsubscribed_contacts.json');
const UNSUB_ENGINE = path.resolve(ROOT_DIR, '..', 'email-campaign-engine', 'unsubscribed_contacts.json');
const RETRIEVED_ON = '2026-12-12';

const EXCLUDED_DOMAINS = new Set([
  'ansleyre.com', 'ansleyatlanta.com', 'metrobrokers.com', 'cbcmetrobrokers.com',
  'peachtreetc.com', 'cgrealtyinc.com', 'drhorton.com', 'pulte.com', 'lennar.com',
  'tollbrothers.com', 'example.com', 'sentry.io', 'wixpress.com', 'w3.org',
  'schema.org', 'wordpress.org', 'googleapis.com', 'gstatic.com', 'cloudflare.com',
  'webdev.com', 'domain.com', 'email.com', 'mysite.com', 'yoursite.com', 'moatable.com',
]);
const EXCLUDED_LOCAL_PREFIXES = /^(bugreport|noreply|no-reply|donotreply|do-not-reply|postmaster|mailer-daemon)@/i;
const EXCLUDED_NAME_TOKENS = ['amy fuchs', 'joe chapman', 'chapman group realty', 'ansley'];

const CANDIDATE_TARGETS = [
  { company: 'Atlanta REALTORS Association', title: 'Member Orientation & Affiliate Desk', city: 'Atlanta', urls: ['https://atlantarealtors.com/contact', 'https://atlantarealtors.com/'] },
  { company: 'Cobb Association of REALTORS', title: 'Education & Affiliate Relations', city: 'Marietta', urls: ['https://cobbrealtors.com/contact/', 'https://cobbrealtors.com/'] },
  { company: 'Northeast Atlanta Metro Association of REALTORS (NAMAR)', title: 'Education & Partner Relations', city: 'Duluth', urls: ['https://namar.org/contact/', 'https://namar.org/'] },
  { company: 'Perimeter East Association of REALTORS', title: 'Orientation & YPN Liaison', city: 'Tucker', urls: ['https://www.dekalbrealtors.com/'] },
  { company: 'Metro South Association of REALTORS', title: 'Association Executive & Member Services', city: 'Stockbridge', urls: ['https://msarboard.com/contact/', 'https://msarboard.com/'] },
  { company: '400 North REALTORS', title: 'Orientation & Affiliate Desk', city: 'Cumming', urls: ['https://400northrealtors.com/contact/', 'https://400northrealtors.com/'] },
  { company: 'East Metro Board of REALTORS', title: 'Member Onboarding Desk', city: 'Covington', urls: ['https://embor.com/'] },
  { company: 'West Metro Board of REALTORS', title: 'Membership & Education Desk', city: 'Carrollton', urls: ['https://westmetrorealtors.com/contact/', 'https://westmetrorealtors.com/'] },
  { company: 'Georgia Realty School', title: 'Post-License & Pre-License School Desk', city: 'Duluth', urls: ['https://www.georgiarealtyschool.com/'] },
  { company: 'GA MLS Training Institute', title: 'Post-License & CE Training Desk', city: 'Tucker', urls: ['https://www.georgiarealestateschool.com/'] },
  { company: 'Atlanta REALTORS School of Real Estate', title: 'School & Education Center', city: 'Sandy Springs', urls: ['https://atlantarealtorscenter.com/'] },
  { company: 'Keller Williams Metro Atlanta (Decatur)', title: 'Market Center Coaching & Training Desk', city: 'Decatur', urls: ['https://www.kwmetroatl.com/'] },
  { company: 'Keller Williams Atlanta Midtown', title: 'Market Center Coaching & Training Desk', city: 'Atlanta', urls: ['https://www.kwatlmidtown.com/', 'https://kwatlmidtown.com/'] },
  { company: 'Keller Williams First Atlanta', title: 'Market Center Coaching & Training Desk', city: 'Atlanta', urls: ['https://kwrawlsgroup.com/contact', 'https://kwrawlsgroup.com/'] },
  { company: 'Keller Williams Atlanta North', title: 'Market Center Coaching & Training Desk', city: 'Marietta', urls: ['https://kwatlantanorth.com/'] },
  { company: 'Keller Williams Sandy Springs', title: 'Market Center Training & Marketing Desk', city: 'Sandy Springs', urls: ['https://kwsandysprings.com/contact', 'https://kwsandysprings.com/'] },
  { company: 'Keller Williams Buckhead', title: 'Market Center Coaching & Training Desk', city: 'Atlanta', urls: ['https://www.kwbuckhead.com/'] },
  { company: 'Chapman Hall Realtors Alpharetta', title: 'Branch Training & New-Agent Desk', city: 'Alpharetta', urls: ['https://chapmanhallalpharetta.com/contact/', 'https://chapmanhallalpharetta.com/'] },
  { company: 'Maximum One Realty Greater Atlanta', title: 'Brokerage Training & New-Agent Desk', city: 'Atlanta', urls: ['https://maximumonerealtygreateratlanta.com/', 'https://mx1training.com/'] },
  { company: 'Barney Fletcher Schools', title: 'Post-License & Pre-License School Desk', city: 'Atlanta', urls: ['https://www.barneyfletcher.com/', 'https://barneyfletcher.com/'] },
  { company: 'Fayette County Board of REALTORS', title: 'Association Executive & Affiliate Coordinator', city: 'Fayetteville', urls: ['https://fayetterealtors.com/wp-json/wp/v2/pages?per_page=20', 'https://fayetterealtors.com/'] },
  { company: 'Cherokee Association of REALTORS', title: 'Staff & Training Coordinator', city: 'Woodstock', urls: ['https://cherokeerealtors.org/wp-json/wp/v2/pages?per_page=20', 'https://cherokeerealtors.org/'] },
  { company: 'Hall County Board of REALTORS', title: 'Association Executive & Education Desk', city: 'Gainesville', urls: ['https://www.hallbor.net/', 'https://garealtor.com/about-gar/local-boards/'] },
];

function loadSuppressedSet() {
  const suppressed = new Set();
  for (const file of [UNSUB_PRIMARY, UNSUB_ENGINE]) {
    if (!fs.existsSync(file)) continue;
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Array.isArray(raw)) continue;
    for (const item of raw) {
      if (typeof item === 'string' && item.includes('@')) suppressed.add(item.trim().toLowerCase());
      else if (item?.email) suppressed.add(String(item.email).trim().toLowerCase());
    }
  }
  return suppressed;
}

function isSuppressed(email, name, company, suppressedSet) {
  const e = String(email || '').trim().toLowerCase();
  if (!e || !e.includes('@') || suppressedSet.has(e)) return true;
  if (EXCLUDED_LOCAL_PREFIXES.test(e)) return true;
  if (/\.(png|jpg|jpeg|webp|svg|gif|css|js)$/i.test(e)) return true;
  const domain = e.split('@')[1] || '';
  for (const ex of EXCLUDED_DOMAINS) {
    if (domain === ex || domain.endsWith(`.${ex}`)) return true;
  }
  const combo = `${name || ''} ${company || ''}`.toLowerCase();
  return EXCLUDED_NAME_TOKENS.some((tok) => combo.includes(tok));
}

function decodeCfEmail(hex) {
  if (!hex || hex.length < 4) return '';
  const key = parseInt(hex.slice(0, 2), 16);
  let out = '';
  for (let i = 2; i < hex.length; i += 2) {
    out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  }
  return out.trim();
}

const mxCache = new Map();
async function resolveMxCached(email) {
  const domain = String(email || '').split('@')[1]?.toLowerCase() || '';
  if (!domain) return false;
  if (mxCache.has(domain)) return mxCache.get(domain);
  let ok = false;
  for (const dohUrl of [
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`,
    `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`,
  ]) {
    try {
      const r = await fetch(dohUrl, { headers: { Accept: 'application/dns-json' }, signal: AbortSignal.timeout(6000) });
      if (r.ok) {
        const j = await r.json();
        if (j.Status === 0 && Array.isArray(j.Answer) && j.Answer.some((a) => a.type === 15 && a.data)) {
          ok = true;
          break;
        }
      }
    } catch {}
  }
  if (!ok) {
    try {
      const records = await dns.promises.resolveMx(domain);
      ok = Array.isArray(records) && records.some((r) => r && r.exchange);
    } catch { ok = false; }
  }
  mxCache.set(domain, ok);
  return ok;
}

function classifyCorridor(cityRaw) {
  const c = String(cityRaw || '').toLowerCase();
  if (/alpharetta|roswell|milton|johns creek|sandy springs|dunwoody/.test(c)) return 'NORTH_FULTON';
  if (/suwanee|duluth|sugar hill|buford|lawrenceville|norcross|peachtree corners|cumming|gainesville/.test(c)) return 'NORTHEAST';
  if (/marietta|smyrna|kennesaw|acworth|woodstock|canton|cartersville|powder springs|vinings|cumberland/.test(c)) return 'NORTHWEST';
  if (/decatur|tucker|stone mountain|lithonia|conyers|covington|loganville|snellville|lilburn|grayson|monroe/.test(c)) return 'EAST';
  if (/peachtree city|newnan|fayetteville|mcdonough|stockbridge|jonesboro|griffin|college park|east point|union city|hampton/.test(c)) return 'SOUTH';
  if (/douglasville|carrollton|villa rica|lithia springs|austell|mableton/.test(c)) return 'WEST';
  return 'INTOWN';
}

function extractEmailsFromHtml(html) {
  const found = new Set();
  for (const m of html.matchAll(/mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi)) {
    found.add(m[1].trim().toLowerCase());
  }
  for (const m of html.matchAll(/data-cfemail=["']([0-9a-fA-F]+)["']/gi)) {
    const dec = decodeCfEmail(m[1]).toLowerCase();
    if (dec.includes('@')) found.add(dec);
  }
  for (const m of html.matchAll(/\b([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g)) {
    found.add(m[1].trim().toLowerCase());
  }
  return [...found];
}

function pickBestEmail(emails) {
  const preferred = /(membership|education|training|coach|careers|ae@|mc@|contact|hello|staff|info|frontdesk|grs@|compliance|support|marketing|embor)/i;
  const sorted = [...emails].sort((a, b) => (preferred.test(b) ? 1 : 0) - (preferred.test(a) ? 1 : 0));
  return sorted[0] || '';
}

function formatId(company, email) {
  const slug = `${company}_${email.split('@')[0]}`.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  return `b2b_rookie_${slug.slice(0, 48)}`;
}

async function fetchLivePage(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
    if (!res.ok) return { ok: false, status: res.status, html: '' };
    return { ok: true, status: res.status, html: await res.text() };
  } catch (err) {
    return { ok: false, status: err.name || 'ERR', html: '' };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const suppressedSet = loadSuppressedSet();
  const existing = JSON.parse(fs.readFileSync(B2B_PATH, 'utf8'));
  const seenEmails = new Set(existing.map((p) => String(p.email || '').trim().toLowerCase()).filter(Boolean));
  const harvested = [];
  let urlsChecked = 0;
  let http200Count = 0;
  let mxPassCount = 0;

  for (const target of CANDIDATE_TARGETS) {
    let matchedRecord = null;
    for (const url of target.urls) {
      urlsChecked++;
      const res = await fetchLivePage(url);
      if (!res.ok) {
        console.log(`  [SKIP ${res.status}] ${url}`);
        continue;
      }
      http200Count++;
      const rawEmails = extractEmailsFromHtml(res.html).filter((e) => !isSuppressed(e, target.company, target.company, suppressedSet));
      if (!rawEmails.length) {
        console.log(`  [HTTP 200 / NO EMAIL] ${url}`);
        continue;
      }
      const email = pickBestEmail(rawEmails);
      const mxOk = await resolveMxCached(email);
      if (!mxOk) {
        console.log(`  [MX FAIL] ${email} (${url})`);
        continue;
      }
      mxPassCount++;
      matchedRecord = {
        id: formatId(target.company, email),
        category: 'rookie_gatekeeper',
        name: `${target.company} — ${target.title}`,
        first: 'there',
        company: target.company,
        title: target.title,
        city: target.city,
        email,
        phone: '',
        source_url: url,
        retrieved_on: RETRIEVED_ON,
        status: 'ready',
        verified: true,
        http_ok: true,
        dns_mx_ok: true,
        corridor: classifyCorridor(target.city),
      };
      console.log(`  [VERIFIED] ${email} <- ${url}`);
      break;
    }
    if (matchedRecord && !seenEmails.has(matchedRecord.email)) {
      seenEmails.add(matchedRecord.email);
      harvested.push(matchedRecord);
    }
  }

  const merged = [...existing, ...harvested];
  fs.writeFileSync(B2B_PATH, JSON.stringify(merged, null, 2) + '\n', 'utf8');
  console.log(`\nSUMMARY: urls_checked=${urlsChecked}, http_200=${http200Count}, mx_passed=${mxPassCount}, new_rookie_gatekeepers=${harvested.length}, total_b2b=${merged.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
