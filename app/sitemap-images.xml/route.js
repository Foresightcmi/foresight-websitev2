import fs from 'fs';
import path from 'path';

export const dynamic = 'force-static';

const SITE_URL = 'https://www.fhinspectionsatl.com';

const SERVICE_HUB_IMAGES = {
  'buyer-inspection': ['/images/foresight-two-inspector-team-atlanta-ga.webp', '/images/two-inspectors-electrical-panel-inspection.webp', '/images/christopher-boykin-homebuyer-report-walkthrough-atlanta-ga.webp', '/images/luxury-home.webp'],
  'radon-testing': ['/images/christopher-boykin-radon-testing-atlanta-ga.webp', '/images/services/radon-testing-poster.webp'],
  'sewer-scope-inspection': ['/images/sewer-scope.webp', '/images/sewer-scope-2.webp', '/images/services/sewer-scope-poster.webp'],
  'pool-inspection': ['/images/pool-inspecting.webp', '/images/services/pool-and-spa-poster.webp'],
  'termite-inspection': ['/images/christopher-boykin-termite-wdo-inspection-atlanta-ga.webp', '/images/crawlspace.webp', '/images/services/termite-inspection-poster.webp'],
  'new-construction-inspection': ['/images/christopher-boykin-pre-drywall-new-construction-inspection-atlanta-ga.webp', '/images/drone-2.webp', '/images/internachi_new_construction_inspector.webp', '/images/services/new-construction-poster.webp'],
  'pre-listing-inspection': ['/images/christopher-boykin-homebuyer-report-walkthrough-atlanta-ga.webp', '/images/crawlspace.webp', '/images/luxury-home.webp'],
  '11-month-warranty-inspection': ['/images/gas-meter.webp', '/images/11-month-warranty-logo.webp', '/images/services/11-month-warranty-poster.webp'],
  'str-short-term-rental-inspection': ['/images/services/short-term-rental-poster.webp', '/images/luxury-home.webp'],
  'mold-testing': ['/images/christopher-boykin-mold-air-quality-testing-atlanta-ga.webp', '/images/moisture-meter.webp', '/images/services/mold-testing-poster.webp'],
  'commercial-property-inspection': ['/images/drone-remote.webp', '/images/luxury-home.webp', '/images/drone-2.webp'],
  'pre-drywall-inspection': ['/images/christopher-boykin-pre-drywall-new-construction-inspection-atlanta-ga.webp', '/images/drone-2.webp'],
  'municipal-rehab-inspections': ['/images/two-inspectors-electrical-panel-inspection.webp', '/images/crawlspace.webp'],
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

const IMAGE_TITLES = {
  '/images/Christopher_Boykin.webp': 'Christopher Boykin, CMI #MICB-1082 — Lead Certified Master Inspector in Metro Atlanta, GA',
  '/images/foresight-two-inspector-team-atlanta-ga.webp': 'Lead Certified Master Inspector Christopher Boykin and Foresight Home Inspections diverse certified team in Metro Atlanta, GA',
  '/images/christopher-boykin-certified-master-inspector-atlanta.webp': 'Christopher Boykin, CMI — Foresight Home Inspections Founder Portrait in Atlanta, GA',
  '/images/two-inspectors-electrical-panel-inspection.webp': 'Christopher Boykin and second certified inspector inspecting a 200-amp electrical panel in Atlanta, GA',
  '/images/christopher-boykin-radon-testing-atlanta-ga.webp': 'Christopher Boykin placing a 48-hour continuous electronic radon monitor in an Atlanta basement',
  '/images/christopher-boykin-termite-wdo-inspection-atlanta-ga.webp': 'Christopher Boykin inspecting exterior foundation wood sill trim for termite and WDO clearance in Metro Atlanta, GA',
  '/images/christopher-boykin-pre-drywall-new-construction-inspection-atlanta-ga.webp': 'Two certified Foresight home inspectors evaluating Phase 1 pre-drywall framing in Metro Atlanta, GA',
  '/images/christopher-boykin-mold-air-quality-testing-atlanta-ga.webp': 'Christopher Boykin operating a calibrated mold spore-trap indoor air sampling pump in Atlanta, GA',
  '/images/christopher-boykin-homebuyer-report-walkthrough-atlanta-ga.webp': 'Christopher Boykin reviewing digital inspection report findings with Atlanta homebuyers',
  '/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp': 'Two certified Foresight home inspectors scanning residential walls with a calibrated infrared thermal camera in Atlanta, GA',
  '/images/ac-pic.webp': 'Two certified Foresight home inspectors evaluating an exterior HVAC AC condenser unit in Metro Atlanta, GA',
  '/images/crawlspace.webp': 'Two certified Foresight home inspectors evaluating an encapsulated crawlspace in Metro Atlanta, GA',
  '/images/gas-meter.webp': 'Christopher Boykin testing a gas water heater with a combustible gas detector in Atlanta, GA',
  '/images/moisture-meter.webp': 'Christopher Boykin checking interior drywall moisture levels with a pinless scanner in Metro Atlanta, GA',
  '/images/pool-inspecting.webp': 'Christopher Boykin performing a residential swimming pool and spa inspection in Atlanta, GA',
  '/images/drone-2.webp': 'Two certified Foresight home inspectors reviewing aerial roof imagery at a Metro Atlanta luxury estate',
  '/images/drone-remote.webp': 'Two certified Foresight home inspectors operating a 4K aerial roof inspection controller in Metro Atlanta, GA',
  '/images/sewer-scope.webp': 'Christopher Boykin running a fiber-optic sewer scope camera at a residential foundation cleanout',
  '/images/sewer-scope-2.webp': 'Christopher Boykin and a second certified inspector running an HD sewer camera into a residential yard cleanout',
  '/images/roof-1.webp': 'Christopher Boykin inspecting brick chimney flashing and roof shingles in Metro Atlanta, GA',
};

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
    '/images/Christopher_Boykin.webp',
    '/images/foresight-two-inspector-team-atlanta-ga.webp',
    '/images/two-inspectors-electrical-panel-inspection.webp',
    '/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp',
    '/images/christopher-boykin-homebuyer-report-walkthrough-atlanta-ga.webp',
    '/images/cmi_logo.webp',
    '/images/cpi_logo.webp',
  ]);
  addImages('/about', ['/images/Christopher_Boykin.webp', '/images/foresight-two-inspector-team-atlanta-ga.webp', '/images/christopher-boykin-certified-master-inspector-atlanta.webp', '/images/cmi_logo.webp']);
  addImages('/about/christopher-boykin', [
    '/images/Christopher_Boykin.webp',
    '/images/foresight-two-inspector-team-atlanta-ga.webp',
    '/images/christopher-boykin-certified-master-inspector-atlanta.webp',
    '/images/christopher-boykin-pre-drywall-new-construction-inspection-atlanta-ga.webp',
    '/images/christopher-boykin-radon-testing-atlanta-ga.webp',
    '/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp',
    '/images/christopher-boykin-mold-air-quality-testing-atlanta-ga.webp',
    '/images/christopher-boykin-homebuyer-report-walkthrough-atlanta-ga.webp',
    '/images/christopher-boykin-termite-wdo-inspection-atlanta-ga.webp',
    '/images/cmi_logo.webp',
  ]);
  addImages('/services', [
    '/images/foresight-two-inspector-team-atlanta-ga.webp',
    '/images/two-inspectors-electrical-panel-inspection.webp',
    '/images/christopher-boykin-pre-drywall-new-construction-inspection-atlanta-ga.webp',
    '/images/christopher-boykin-radon-testing-atlanta-ga.webp',
    '/images/christopher-boykin-termite-wdo-inspection-atlanta-ga.webp',
    '/images/christopher-boykin-mold-air-quality-testing-atlanta-ga.webp',
    '/images/christopher-boykin-homebuyer-report-walkthrough-atlanta-ga.webp',
    '/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp',
    '/images/drone-2.webp',
    '/images/drone-remote.webp',
    '/images/ac-pic.webp',
    '/images/crawlspace.webp',
    '/images/gas-meter.webp',
    '/images/moisture-meter.webp',
    '/images/pool-inspecting.webp',
    '/images/sewer-scope.webp',
    '/images/sewer-scope-2.webp',
    '/images/roof-1.webp',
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
          .map((img) => {
            const rel = img.replace(SITE_URL, '');
            const title = IMAGE_TITLES[rel];
            return `    <image:image>\n      <image:loc>${escapeXml(img)}</image:loc>${title ? `\n      <image:title>${escapeXml(title)}</image:title>` : ''}\n    </image:image>`;
          })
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
