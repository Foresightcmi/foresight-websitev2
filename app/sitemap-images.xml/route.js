import fs from 'fs';
import path from 'path';

export const dynamic = 'force-static';

const SITE_URL = 'https://www.fhinspectionsatl.com';

const SERVICE_HUB_IMAGES = {
  'buyer-inspection': ['/images/two-inspectors-electrical-panel-inspection.webp', '/images/luxury-home.webp'],
  'radon-testing': ['/images/services/radon-testing-poster.webp'],
  'sewer-scope-inspection': ['/images/sewer-scope.webp', '/images/sewer-scope-2.webp', '/images/services/sewer-scope-poster.webp'],
  'pool-inspection': ['/images/pool-inspecting.webp', '/images/services/pool-and-spa-poster.webp'],
  'termite-inspection': ['/images/crawlspace.webp', '/images/services/termite-inspection-poster.webp'],
  'new-construction-inspection': ['/images/drone-2.webp', '/images/internachi_new_construction_inspector.webp', '/images/services/new-construction-poster.webp'],
  'pre-listing-inspection': ['/images/luxury-home.webp', '/images/crawlspace.webp'],
  '11-month-warranty-inspection': ['/images/11-month-warranty-logo.webp', '/images/services/11-month-warranty-poster.webp'],
  'str-short-term-rental-inspection': ['/images/services/short-term-rental-poster.webp', '/images/luxury-home.webp'],
  'mold-testing': ['/images/thermal-1.webp', '/images/services/mold-testing-poster.webp'],
  'commercial-property-inspection': ['/images/luxury-home.webp', '/images/drone-2.webp'],
  'pre-drywall-inspection': ['/images/drone-2.webp', '/images/luxury-home.webp'],
  'municipal-rehab-inspections': ['/images/crawlspace.webp', '/images/two-inspectors-electrical-panel-inspection.webp'],
};

const VIDEO_POSTERS = [
  ['/videos/complete-home-systems-diagnostic', '/images/home-systems-poster.webp'],
  ['/videos/new-construction-inspections', '/images/services/new-construction-poster.webp'],
  ['/videos/11-month-warranty-inspection', '/images/services/11-month-warranty-poster.webp'],
  ['/videos/pool-and-spa-inspections', '/images/services/pool-and-spa-poster.webp'],
  ['/videos/sewer-scope-inspections', '/images/services/sewer-scope-poster.webp'],
  ['/videos/termite-and-wdo-inspections', '/images/services/termite-inspection-poster.webp'],
  ['/videos/radon-gas-testing', '/images/services/radon-testing-poster.webp'],
  ['/videos/mold-indoor-air-quality-testing', '/images/services/mold-testing-poster.webp'],
  ['/videos/short-term-rental-str-compliance-inspection', '/images/services/short-term-rental-poster.webp'],
];

function escapeXml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function GET() {
  const cwd = process.cwd();
  const publicDir = path.join(cwd, 'public');
  const urlMap = new Map();

  const addImages = (routePath, relImages) => {
    const loc = routePath ? `${SITE_URL}${routePath}` : SITE_URL;
    for (const rel of relImages) {
      if (typeof rel !== 'string' || !rel.trim()) continue;
      const normalized = rel.startsWith('/') ? rel : `/${rel}`;
      const diskPath = path.join(publicDir, normalized.replace(/^\//, ''));
      if (!fs.existsSync(diskPath)) continue;
      if (!urlMap.has(loc)) urlMap.set(loc, new Set());
      urlMap.get(loc).add(`${SITE_URL}${normalized}`);
    }
  };

  addImages('', [
    '/images/luxury-home.webp',
    '/images/two-inspectors-electrical-panel-inspection.webp',
    '/images/cmi_logo.webp',
    '/images/cpi_logo.webp',
  ]);
  addImages('/about', ['/images/Christopher_Boykin.webp', '/images/cmi_logo.webp']);
  addImages('/about/christopher-boykin', ['/images/Christopher_Boykin.webp', '/images/cmi_logo.webp']);
  addImages('/services', [
    '/images/two-inspectors-electrical-panel-inspection.webp',
    '/images/drone-2.webp',
    '/images/ac-pic.webp',
    '/images/crawlspace.webp',
    '/images/gas-meter.webp',
    '/images/pool-inspecting.webp',
    '/images/sewer-scope.webp',
    '/images/luxury-home.webp',
  ]);

  for (const [slug, imgs] of Object.entries(SERVICE_HUB_IMAGES)) {
    addImages(`/services/${slug}`, imgs);
  }
  const servicesPath = path.join(cwd, 'data', 'services-pseo.json');
  if (fs.existsSync(servicesPath)) {
    const services = JSON.parse(fs.readFileSync(servicesPath, 'utf8'));
    for (const s of services) {
      if (!s?.slug) continue;
      const imgs = SERVICE_HUB_IMAGES[s.slug] || ['/images/two-inspectors-electrical-panel-inspection.webp'];
      addImages(`/services/${s.slug}`, imgs);
    }
  }

  addImages('/compare/thermal-imaging-vs-standard-visual-inspection', [
    '/images/thermal-ceiling.webp',
    '/images/visual-ceiling.webp',
    '/images/thermal-1.webp',
  ]);
  const comparisonsPath = path.join(cwd, 'data', 'comparisons-pseo.json');
  if (fs.existsSync(comparisonsPath)) {
    const comparisons = JSON.parse(fs.readFileSync(comparisonsPath, 'utf8'));
    for (const c of comparisons) {
      if (c?.slug && c?.image) addImages(`/compare/${c.slug}`, [c.image]);
    }
  }

  for (const [videoRoute, poster] of VIDEO_POSTERS) {
    addImages(videoRoute, [poster]);
  }

  const defectsPath = path.join(cwd, 'data', 'defects-pseo.json');
  if (fs.existsSync(defectsPath)) {
    const defects = JSON.parse(fs.readFileSync(defectsPath, 'utf8'));
    for (const d of defects) {
      if (d?.slug && d?.image) addImages(`/defects/${d.slug}`, [d.image]);
    }
  }

  const xmlItems = [...urlMap.entries()]
    .map(
      ([loc, imgs]) =>
        `  <url>\n    <loc>${escapeXml(loc)}</loc>\n${[...imgs]
          .map((img) => `    <image:image>\n      <image:loc>${escapeXml(img)}</image:loc>\n    </image:image>`)
          .join('\n')}\n  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${xmlItems}\n</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  });
}
