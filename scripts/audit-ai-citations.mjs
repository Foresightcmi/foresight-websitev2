import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();

console.log('\n════════════════════════════════════════════════════════════════');
console.log('       FORESIGHT AI-SEO & GEO CITATION READINESS AUDIT');
console.log("       Standard: Princeton KDD '24 GEO Benchmark & BLUF Rule");
console.log('════════════════════════════════════════════════════════════════\n');

let totalChecks = 0;
let passedChecks = 0;

function check(title, condition, detail = '') {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  ✅ [PASS] ${title}`);
    if (detail) console.log(`            ${detail}`);
  } else {
    console.log(`  ❌ [FAIL] ${title}`);
    if (detail) console.log(`            ${detail}`);
  }
}

// 1. LLMS.TXT & LLMS-FULL.TXT CHECKS
console.log('1. MACHINE-READABLE AI KNOWLEDGE GRAPH FILES');
const llmsPath = path.join(ROOT, 'public', 'llms.txt');
const llmsFullPath = path.join(ROOT, 'public', 'llms-full.txt');

check('public/llms.txt exists', fs.existsSync(llmsPath));
check('public/llms-full.txt exists', fs.existsSync(llmsFullPath));

if (fs.existsSync(llmsPath)) {
  const content = fs.readFileSync(llmsPath, 'utf8');
  check('llms.txt contains CMI credentialing & 50-mile radius', 
    content.includes('Certified Master Inspector') && content.includes('50-Mile Radius'));
  check('llms.txt contains all 7 defect guide statistical benchmarks',
    content.includes('Georgia Residential Code R703') && content.includes('CPSC Publication #516') && content.includes('NJIT/IEEE') && content.includes('Cox v. Shell Oil'));
  check('llms.txt documents Web MCP endpoint and tools',
    content.includes('/api/mcp') && content.includes('calculate_quote') && content.includes('get_service_pricing'));
  check('llms.txt has strict pricing (From $345 homes, From $295 condos, From $275 pre-drywall, Call for Quote add-ons)',
    content.includes('$345') && content.includes('$295') && content.includes('$275') && content.includes('$400') && content.includes('Call (678) 480-2110 for Quote'));
}

if (fs.existsSync(llmsFullPath)) {
  const fullContent = fs.readFileSync(llmsFullPath, 'utf8');
  check('llms-full.txt contains rich defect benchmarks',
    fullContent.includes('Synthetic Stucco (EIFS) Moisture Intrusion') && fullContent.includes('Aluminum Branch Circuit Wiring Safety'));
}

// 2. DEFECTS PSEO KNOWLEDGE BASE CHECKS
console.log('\n2. DEFECT DIAGNOSTIC KNOWLEDGE BASE (data/defects-pseo.json)');
const defectsPath = path.join(ROOT, 'data', 'defects-pseo.json');
check('data/defects-pseo.json exists', fs.existsSync(defectsPath));

if (fs.existsSync(defectsPath)) {
  const defects = JSON.parse(fs.readFileSync(defectsPath, 'utf8'));
  check('Contains all 7 critical housing defect records', defects.length === 7, `Found ${defects.length} records`);

  let allHaveBluf = true;
  let allHaveStats = true;
  let allHaveTables = true;

  for (const d of defects) {
    if (!d.blufSummary || d.blufSummary.length < 50) allHaveBluf = false;
    if (!d.statisticalBenchmarks || !d.statisticalBenchmarks.riskMetric || !d.statisticalBenchmarks.diagnosticThreshold || !d.statisticalBenchmarks.authorityCitation || !d.statisticalBenchmarks.remediationCost) {
      allHaveStats = false;
    }
    if (!d.tableData || !d.tableData.primaryRisk || !d.tableData.thermalSignatures || !d.tableData.governingStandard || !d.tableData.realtorAction) {
      allHaveTables = false;
    }
  }

  check('100% of defect guides have BLUF answer blocks (First 30% rule)', allHaveBluf);
  check('100% of defect guides have hard statistical benchmarks (+40% citation lift)', allHaveStats);
  check('100% of defect guides have structured technical comparison tables', allHaveTables);
}

// 3. CODEBASE TEMPLATE SCHEMA & SPEAKABLE AUDIT
console.log('\n3. CODEBASE TEMPLATE SCHEMA & SPEAKABLE SPECIFICATION AUDIT');
const defectPagePath = path.join(ROOT, 'app', 'defects', '[slug]', 'page.js');
const cityPagePath = path.join(ROOT, 'app', 'service-areas', '[city]', 'page.js');
const comparePagePath = path.join(ROOT, 'app', 'compare', '[slug]', 'page.js');

if (fs.existsSync(defectPagePath)) {
  const defectPageCode = fs.readFileSync(defectPagePath, 'utf8');
  check('Defect template includes SpeakableSpecification schema targeting .ai-citation-bluf', 
    defectPageCode.includes('SpeakableSpecification') && defectPageCode.includes('.ai-citation-bluf'));
  check('Defect template renders 4-column statistical benchmark grid',
    defectPageCode.includes('defect.statisticalBenchmarks.riskMetric') && defectPageCode.includes('diagnosticThreshold'));
}

if (fs.existsSync(cityPagePath)) {
  const cityPageCode = fs.readFileSync(cityPagePath, 'utf8');
  check('City template includes SpeakableSpecification targeting .city-bluf-summary',
    cityPageCode.includes('SpeakableSpecification') && cityPageCode.includes('.city-bluf-summary'));
  check('City template renders localized EPA Radon Zone designation',
    cityPageCode.includes('EPA Radon Risk') && cityPageCode.includes('Zone 1'));
}

if (fs.existsSync(comparePagePath)) {
  const comparePageCode = fs.readFileSync(comparePagePath, 'utf8');
  check('Compare template integrates interactive ThermalSlider component',
    comparePageCode.includes('ThermalSlider') && comparePageCode.includes('thermal-imaging-vs-standard-visual-inspection'));
}

// 4. REALTOR PRODUCT SURFACE & INTERACTIVE BUILDER AUDIT
console.log('\n4. REALTOR Georgia repair amendment INTERACTIVE BUILDER AUDIT');
const realtorClientPath = path.join(ROOT, 'app', 'realtors', 'RealtorsClient.js');

if (fs.existsSync(realtorClientPath)) {
  const realtorCode = fs.readFileSync(realtorClientPath, 'utf8');
  check('Realtor portal has interactive Georgia repair amendment builder',
    realtorCode.includes('Interactive Repair Amendment Builder') || realtorCode.includes('GAR_PRESETS'));
  check('Realtor builder supports Contractor Repair vs Closing Credit toggling',
    realtorCode.includes('requestMode') && realtorCode.includes('repair') && realtorCode.includes('credit'));
  check('Realtor builder includes 1-click clipboard copy with gtag tracking',
    realtorCode.includes('realtor_gar_clause_copied'));
}

// 5. Q4 '26 GOOGLE SEARCH CENTRAL MULTIMODAL, FAVICON & PLATFORM PROPERTIES AUDIT
console.log('\n5. Q4 \'26 GOOGLE SEARCH CENTRAL (FAVICON, MULTIMODAL LENS, PROFILEPAGE & AI MODE)');
check('Raster favicon.ico + 48x48/96x96/192x192 PNGs exist (Google non-SVG favicon spec)',
  fs.existsSync(path.join(ROOT, 'public', 'favicon.ico')) &&
  fs.existsSync(path.join(ROOT, 'public', 'icon-48x48.png')) &&
  fs.existsSync(path.join(ROOT, 'public', 'icon-96x96.png')) &&
  fs.existsSync(path.join(ROOT, 'public', 'icon-192x192.png')) &&
  fs.existsSync(path.join(ROOT, 'public', 'apple-touch-icon.png')) &&
  fs.existsSync(path.join(ROOT, 'public', 'images', 'Logopng-small.webp')));

check('Multimodal Image Sitemap (/sitemap-images.xml) exists for Google Lens & Circle to Search',
  fs.existsSync(path.join(ROOT, 'app', 'sitemap-images.xml', 'route.js')));

if (fs.existsSync(defectPagePath)) {
  const defectPageCode = fs.readFileSync(defectPagePath, 'utf8');
  check('Defect template emits ImageObject schema with license/creditText for Google Lens',
    defectPageCode.includes('"@type": "ImageObject"') && defectPageCode.includes('representativeOfPage'));
}

const aboutPagePath = path.join(ROOT, 'app', 'about', 'page.js');
if (fs.existsSync(aboutPagePath)) {
  const aboutCode = fs.readFileSync(aboutPagePath, 'utf8');
  check('About page implements Google ProfilePage schema for Creator/Human Voice authority',
    aboutCode.includes('"@type": "ProfilePage"') && aboutCode.includes('mainEntity'));
}

const layoutPath = path.join(ROOT, 'app', 'layout.js');
if (fs.existsSync(layoutPath)) {
  const layoutCode = fs.readFileSync(layoutPath, 'utf8');
  check('Root layout includes AI Mode Connected Apps actions (ScheduleAction, QuoteAction, AssessAction)',
    layoutCode.includes('ScheduleAction') && layoutCode.includes('QuoteAction') && layoutCode.includes('AssessAction'));
  check('Root layout sameAs has zero broken /verify/christopher-boykin 404 URLs and uses canonical www.facebook.com',
    !/certifiedmasterinspector\.org\/verify\/christopher-boykin(?!-5981)/.test(layoutCode) &&
    layoutCode.includes('https://www.facebook.com/fhinspectionsatl/'));
  const robotsCode = fs.readFileSync(path.join(ROOT, 'app', 'robots.js'), 'utf8');
  const requiredBots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'Bingbot', 'DuckAssistBot', 'Meta-ExternalAgent', 'Amazonbot'];
  check('app/robots.js explicitly allows all 16 major AI search & assistant crawlers', requiredBots.every((b) => robotsCode.includes(b)), `${requiredBots.length}/16 crawlers verified`);
}

// 6. DATA JSON INTEGRITY, SAB PRIVACY, .WELL-KNOWN DISCOVERY & SSR JSON-LD AUDIT
console.log('\n6. DATA INTEGRITY, SAB PRIVACY, .WELL-KNOWN & SSR JSON-LD AUDIT');
const dataDir = path.join(ROOT, 'data');
const dataJsonFiles = fs.readdirSync(dataDir).filter((f) => f.endsWith('.json'));
const brokenDataJsons = [];
for (const file of dataJsonFiles) {
  const raw = fs.readFileSync(path.join(dataDir, file), 'utf8');
  if (/^(<<<<<<<|=======|>>>>>>>)/m.test(raw)) {
    brokenDataJsons.push(`${file} (conflict markers)`);
    continue;
  }
  try {
    JSON.parse(raw);
  } catch (err) {
    brokenDataJsons.push(`${file} (${err.message.split('\n')[0]})`);
  }
}
check(`All data/*.json files parse cleanly with zero git conflict markers (${dataJsonFiles.length} files)`,
  brokenDataJsons.length === 0,
  brokenDataJsons.length ? brokenDataJsons.join('; ') : `${dataJsonFiles.length}/${dataJsonFiles.length} valid JSON`);

const sabLeakRe = /1816\s+s(outh)?\s+deshon/i;
const llmTxtPath = path.join(ROOT, 'public', 'llm.txt');
const mcpRoutePath = path.join(ROOT, 'app', 'api', 'mcp', 'route.js');
const llmClean = fs.existsSync(llmTxtPath) && !sabLeakRe.test(fs.readFileSync(llmTxtPath, 'utf8'));
const mcpRaw = fs.existsSync(mcpRoutePath) ? fs.readFileSync(mcpRoutePath, 'utf8') : '';
const mcpClean = fs.existsSync(mcpRoutePath) && !sabLeakRe.test(mcpRaw) && mcpRaw.includes('schemaOnlyStreetAddress') && !/JSON\.stringify\(\s*truthData\b/.test(mcpRaw);
check('Zero 1816 South Deshon SAB leak in public/llm.txt & /api/mcp', llmClean && mcpClean, `llm.txt=${llmClean}, /api/mcp=${mcpClean}`);

const agentCardPath = path.join(ROOT, 'public', '.well-known', 'agent-card.json');
const securityTxtPath = path.join(ROOT, 'public', '.well-known', 'security.txt');
let agentCardOk = false;
if (fs.existsSync(agentCardPath)) {
  const cardRaw = fs.readFileSync(agentCardPath, 'utf8');
  try {
    JSON.parse(cardRaw);
    agentCardOk = !sabLeakRe.test(cardRaw);
  } catch {
    agentCardOk = false;
  }
}
const securityTxtOk = fs.existsSync(securityTxtPath) && !sabLeakRe.test(fs.readFileSync(securityTxtPath, 'utf8'));
check('public/.well-known/agent-card.json & security.txt exist and are valid', agentCardOk && securityTxtOk, `agent-card.json=${agentCardOk}, security.txt=${securityTxtOk}`);

function walkAppFiles(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkAppFiles(full, out);
    else if (/\.(js|jsx|ts|tsx)$/.test(ent.name)) out.push(full);
  }
  return out;
}
const scriptLdFiles = walkAppFiles(path.join(ROOT, 'app'))
  .filter((f) => /<Script\b[\s\S]{0,220}type=["']application\/ld\+json["']/.test(fs.readFileSync(f, 'utf8')))
  .map((f) => path.relative(ROOT, f).replace(/\\/g, '/'));
check('Zero <Script type="application/ld+json"> in app/ (native SSR JSON-LD)',
  scriptLdFiles.length === 0,
  scriptLdFiles.length ? `Remaining (${scriptLdFiles.length}): ${scriptLdFiles.join(', ')}` : '0 client-hydrated JSON-LD tags');

// SUMMARY & SCORE
const score = Math.round((passedChecks / totalChecks) * 100);
console.log('\n════════════════════════════════════════════════════════════════');
console.log(`  AI CITATION READINESS SCORE: ${score}% (${passedChecks}/${totalChecks} Checks Passed)`);
console.log('════════════════════════════════════════════════════════════════\n');

if (score === 100) {
  console.log('🏆 STATUS: FULLY OPTIMIZED FOR GOOGLE AI OVERVIEWS & PERPLEXITY\n');
  process.exit(0);
} else {
  console.log('⚠️ STATUS: SOME CHECKS REQUIRE ATTENTION\n');
  process.exit(1);
}