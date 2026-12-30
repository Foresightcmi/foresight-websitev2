import fs from 'fs';
import path from 'path';
import {
  shouldIndexServiceCity,
  shouldIndexCityGuide,
  shouldIndexComparison,
  shouldIndexNeighborhood,
} from '../lib/pseoIndexPolicy';

export default async function sitemap() {
  const CITIES_FILE = path.join(process.cwd(), 'data', 'cities.json');
  const POSTS_FILE = path.join(process.cwd(), 'data', 'posts.json');
  
  const baseUrl = 'https://www.fhinspectionsatl.com';
  const routes = [];
  
  // 1. Static Pages
  const staticPages = [
    { loc: '', changefreq: 'weekly', priority: 1.0 },
    { loc: '/services', changefreq: 'monthly', priority: 0.8 },
    { loc: '/services/buyer-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/radon-testing', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/termite-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/sewer-scope-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/pre-drywall-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/new-construction-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/pool-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/pre-listing-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/11-month-warranty-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/str-short-term-rental-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/municipal-rehab-inspections', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/mold-testing', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/commercial-property-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/condo-townhome-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/rental-property-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/investor-due-diligence-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/luxury-estate-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/services/fha-va-loan-home-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/samples', changefreq: 'monthly', priority: 0.85 },
    { loc: '/about', changefreq: 'monthly', priority: 0.8 },
    { loc: '/about/christopher-boykin', changefreq: 'monthly', priority: 0.85 },
    { loc: '/realtors', changefreq: 'monthly', priority: 0.8 },
    { loc: '/first-deal', changefreq: 'monthly', priority: 0.85 },
    { loc: '/quote', changefreq: 'weekly', priority: 0.9 },
    { loc: '/list-of-3', changefreq: 'weekly', priority: 0.9 },
    { loc: '/compare', changefreq: 'weekly', priority: 0.9 },
    { loc: '/risk-scanner', changefreq: 'weekly', priority: 0.85 },
    { loc: '/repair-credit-calculator', changefreq: 'weekly', priority: 0.85 },
    { loc: '/home-system-lifespan-calculator', changefreq: 'weekly', priority: 0.85 },
    { loc: '/defects', changefreq: 'monthly', priority: 0.85 },
    { loc: '/homebuyer-red-flags', changefreq: 'weekly', priority: 0.9 },
    { loc: '/homeowner-care', changefreq: 'monthly', priority: 0.85 },

    { loc: '/blog', changefreq: 'weekly', priority: 0.7 },
    { loc: '/press', changefreq: 'monthly', priority: 0.85 },
    { loc: '/research/atlanta-home-inspection-findings-2026', changefreq: 'monthly', priority: 0.9 },
    { loc: '/research/dekalb-county-home-inspection-findings', changefreq: 'monthly', priority: 0.85 },
    { loc: '/research/atlanta-new-construction-pre-drywall-findings', changefreq: 'monthly', priority: 0.85 },
    { loc: '/research/metro-atlanta-home-repair-credit-guide', changefreq: 'monthly', priority: 0.85 },
    { loc: '/contact', changefreq: 'monthly', priority: 0.7 },
    { loc: '/due-diligence', changefreq: 'weekly', priority: 0.9 },
    { loc: '/neighborhoods', changefreq: 'weekly', priority: 0.85 },
    { loc: '/service-areas', changefreq: 'monthly', priority: 0.7 },
    { loc: '/service-areas/counties', changefreq: 'monthly', priority: 0.8 },
    { loc: '/service-areas/dekalb-county-compliance', changefreq: 'monthly', priority: 0.85 },
    { loc: '/service-areas/atlanta-str-compliance', changefreq: 'monthly', priority: 0.85 },
    { loc: '/service-areas/south-fulton-rental-compliance', changefreq: 'monthly', priority: 0.85 },
    { loc: '/ai-fact-sheet', changefreq: 'monthly', priority: 0.85 },
    { loc: '/developers', changefreq: 'monthly', priority: 0.85 },
    { loc: '/mcp', changefreq: 'monthly', priority: 0.85 },
    { loc: '/free-utility-setup', changefreq: 'monthly', priority: 0.8 },
    { loc: '/review', changefreq: 'monthly', priority: 0.8 },
    { loc: '/faq', changefreq: 'monthly', priority: 0.7 },
    { loc: '/videos', changefreq: 'weekly', priority: 0.85 },
    { loc: '/videos/complete-home-systems-diagnostic', changefreq: 'monthly', priority: 0.9 },
    { loc: '/videos/new-construction-inspections', changefreq: 'monthly', priority: 0.85 },
    { loc: '/videos/11-month-warranty-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/videos/pool-and-spa-inspections', changefreq: 'monthly', priority: 0.85 },
    { loc: '/videos/sewer-scope-inspections', changefreq: 'monthly', priority: 0.85 },
    { loc: '/videos/termite-and-wdo-inspections', changefreq: 'monthly', priority: 0.85 },
    { loc: '/videos/radon-gas-testing', changefreq: 'monthly', priority: 0.85 },
    { loc: '/videos/mold-indoor-air-quality-testing', changefreq: 'monthly', priority: 0.85 },
    { loc: '/videos/short-term-rental-str-compliance-inspection', changefreq: 'monthly', priority: 0.85 },
    { loc: '/privacy', changefreq: 'yearly', priority: 0.3 },
    { loc: '/terms', changefreq: 'yearly', priority: 0.3 }
  ];
  
  const normalizeIsoDate = (val) => {
    if (!val) return null;
    const s = String(val).trim();
    const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
    const dotted = s.match(/^(\d{4})\.(\d{2})\.(\d{2})$/);
    if (dotted) return `${dotted[1]}-${dotted[2]}-${dotted[3]}`;
    const parsed = Date.parse(s);
    if (!Number.isNaN(parsed)) return new Date(parsed).toISOString().split('T')[0];
    return null;
  };

  const getDeterministicJsonDate = (dataFileName, fallbackIso = '2026-12-06') => {
    try {
      const fullPath = path.join(process.cwd(), 'data', dataFileName);
      if (!fs.existsSync(fullPath)) return fallbackIso;
      const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      const candidates = [];
      const collect = (obj) => {
        if (!obj || typeof obj !== 'object') return;
        for (const key of ['lastUpdated', 'retrieved_on', 'Last Refreshed', 'dateModified', 'syncedAt', 'date']) {
          const d = normalizeIsoDate(obj[key]);
          if (d) candidates.push(d);
        }
      };
      if (Array.isArray(parsed)) parsed.forEach(collect);
      else collect(parsed);
      if (candidates.length > 0) return candidates.sort().at(-1);
    } catch {}
    return fallbackIso;
  };

  // Use genuine content-source dates rather than daily automated sync receipts
  // so unchanged static URLs never emit synthetic freshness bumps.
  const truthMod = getDeterministicJsonDate('truth.json', '2026-12-19');
  const cityCensusMod = getDeterministicJsonDate('city-census-2024.json', '2026-12-06');
  const countyCensusMod = getDeterministicJsonDate('county-census-2024.json', '2026-12-06');
  const contentUpgradeMod = '2026-12-22';
  const now = truthMod;
  const staticMod = truthMod;
  const defectsMod = getDeterministicJsonDate('defects-pseo.json', '2026-12-05');
  const comparisonsMod = contentUpgradeMod;
  const neighborhoodsMod = contentUpgradeMod;
  const countiesMod = countyCensusMod;
  const colonyMod = getDeterministicJsonDate('seo-colony-matrix.json', contentUpgradeMod);
  
  for (const page of staticPages) {
    routes.push({
      url: `${baseUrl}${page.loc}`,
      lastModified: staticMod,
      changeFrequency: page.changefreq,
      priority: page.priority,
    });
  }
  
  // 2. Dynamic City Landing Pages
  if (fs.existsSync(CITIES_FILE)) {
    try {
      const cities = JSON.parse(fs.readFileSync(CITIES_FILE, 'utf8'));
      for (const city of cities) {
        const slug = city['City Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const lastMod = normalizeIsoDate(city['Last Refreshed']) || cityCensusMod;
        if (!shouldIndexCityGuide(slug)) continue;
          
        routes.push({
          url: `${baseUrl}/service-areas/${slug}`,
          lastModified: lastMod,
          changeFrequency: 'monthly',
          priority: 0.8,
        });
      }
    } catch (err) {
      console.error('Error reading cities in sitemap.js:', err);
    }
  }
  
  // 3. Dynamic Blog Pages
  if (fs.existsSync(POSTS_FILE)) {
    try {
      const posts = JSON.parse(fs.readFileSync(POSTS_FILE, 'utf8'));
      for (const post of posts) {
        const lastMod = normalizeIsoDate(post.dateModified || post.date) || now;
          
        routes.push({
          url: `${baseUrl}/blog/${post.slug}`,
          lastModified: lastMod,
          changeFrequency: 'monthly',
          priority: 0.7,
        });
      }
    } catch (err) {
      console.error('Error reading posts in sitemap.js:', err);
    }
  }

  // 4. Dynamic pSEO Service x City Pages
  const SERVICES_PSEO_FILE = path.join(process.cwd(), 'data', 'services-pseo.json');
  if (fs.existsSync(CITIES_FILE) && fs.existsSync(SERVICES_PSEO_FILE)) {
    try {
      const cities = JSON.parse(fs.readFileSync(CITIES_FILE, 'utf8'));
      const services = JSON.parse(fs.readFileSync(SERVICES_PSEO_FILE, 'utf8'));

      for (const service of services) {
        for (const city of cities) {
          const citySlug = city['City Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-');
          if (!shouldIndexServiceCity(service.slug, citySlug)) continue;
          const lastMod = [normalizeIsoDate(city['Last Refreshed']), cityCensusMod].filter(Boolean).sort().at(-1) || now;
          routes.push({
            url: `${baseUrl}/services/${service.slug}/${citySlug}`,
            lastModified: lastMod,
            changeFrequency: 'monthly',
            priority: 0.75,
          });
        }
      }
    } catch (err) {
      console.error('Error adding pSEO routes in sitemap.js:', err);
    }
  }

  // 5. Dynamic Defect Evaluation Pages
  const DEFECTS_FILE = path.join(process.cwd(), 'data', 'defects-pseo.json');
  if (fs.existsSync(DEFECTS_FILE)) {
    try {
      const defects = JSON.parse(fs.readFileSync(DEFECTS_FILE, 'utf8'));
      for (const d of defects) {
        routes.push({
          url: `${baseUrl}/defects/${d.slug}`,
          lastModified: defectsMod,
          changeFrequency: 'monthly',
          priority: 0.8,
        });
      }
    } catch (err) {
      console.error('Error reading defects in sitemap.js:', err);
    }
  }

  // 6. Dynamic Comparison Framework Pages
  const COMPARISONS_FILE = path.join(process.cwd(), 'data', 'comparisons-pseo.json');
  if (fs.existsSync(COMPARISONS_FILE)) {
    try {
      const comparisons = JSON.parse(fs.readFileSync(COMPARISONS_FILE, 'utf8'));
      for (const c of comparisons) {
        if (!shouldIndexComparison(c.slug)) continue;
        routes.push({
          url: `${baseUrl}/compare/${c.slug}`,
          lastModified: comparisonsMod,
          changeFrequency: 'monthly',
          priority: 0.8,
        });
      }
    } catch (err) {
      console.error('Error reading comparisons in sitemap.js:', err);
    }
  }

  // 7. Dynamic Neighborhood & Subdivision Hubs
  const NEIGHBORHOODS_FILE = path.join(process.cwd(), 'data', 'neighborhoods-pseo.json');
  if (fs.existsSync(NEIGHBORHOODS_FILE)) {
    try {
      const neighborhoods = JSON.parse(fs.readFileSync(NEIGHBORHOODS_FILE, 'utf8'));
      for (const n of neighborhoods) {
        if (!shouldIndexNeighborhood(n.slug)) continue;
        routes.push({
          url: `${baseUrl}/neighborhoods/${n.slug}`,
          lastModified: neighborhoodsMod,
          changeFrequency: 'monthly',
          priority: 0.85,
        });
      }
    } catch (err) {
      console.error('Error reading neighborhoods in sitemap.js:', err);
    }
  }

  // 8. Dynamic County Landing Hubs
  const COUNTIES_FILE = path.join(process.cwd(), 'data', 'counties-pseo.json');
  if (fs.existsSync(COUNTIES_FILE)) {
    try {
      const counties = JSON.parse(fs.readFileSync(COUNTIES_FILE, 'utf8'));
      for (const c of counties) {
        routes.push({
          url: `${baseUrl}/service-areas/counties/${c.slug}`,
          lastModified: countiesMod,
          changeFrequency: 'monthly',
          priority: 0.85,
        });
      }
    } catch (err) {
      console.error('Error reading counties in sitemap.js:', err);
    }
  }

  // 9. Dynamic SEO Colony FAQ Pages (26 long-tail AEO/GEO routes)
  const COLONY_MATRIX_FILE = path.join(process.cwd(), 'data', 'seo-colony-matrix.json');
  if (fs.existsSync(COLONY_MATRIX_FILE)) {
    try {
      const matrix = JSON.parse(fs.readFileSync(COLONY_MATRIX_FILE, 'utf8'));
      const questions = Array.isArray(matrix.questions) ? matrix.questions : [];
      for (const q of questions) {
        if (!q || !q.slug) continue;
        routes.push({
          url: encodeURI(`${baseUrl}/faq/${q.slug}`),
          lastModified: colonyMod,
          changeFrequency: 'monthly',
          priority: 0.8,
        });
      }
    } catch (err) {
      console.error('Error reading seo-colony-matrix in sitemap.js:', err);
    }
  }

  // Deduplicate routes by URL
  const seenUrls = new Set();
  const uniqueRoutes = [];
  for (const r of routes) {
    if (!seenUrls.has(r.url)) {
      seenUrls.add(r.url);
      uniqueRoutes.push(r);
    }
  }

  return uniqueRoutes;
}


