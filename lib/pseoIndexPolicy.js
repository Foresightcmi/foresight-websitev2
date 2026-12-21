// Index policy for programmatic (pSEO) pages.
// Only high-intent / proven URLs are indexable; everything else is noindex,follow
// and omitted from the sitemap. Routes themselves still render (no 404s).

export const CORE_METRO_CITIES = new Set([
  'atlanta', 'sandy-springs', 'alpharetta', 'roswell', 'johns-creek', 'marietta',
  'smyrna', 'decatur', 'dunwoody', 'lawrenceville', 'duluth', 'suwanee', 'buford',
  'kennesaw', 'woodstock', 'canton', 'cumming', 'milton', 'peachtree-corners',
  'norcross', 'lilburn', 'tucker', 'lithonia', 'stonecrest', 'mcdonough', 'newnan',
  'peachtree-city', 'douglasville', 'fayetteville', 'acworth', 'powder-springs',
  'forest-park', 'morrow', 'jonesboro',
]);

// Exact service x city paths that already earn impressions/clicks. Never noindex these.
export const PROTECTED_SERVICE_CITY_PATHS = new Set([
  '/services/11-month-warranty-inspection/cartersville',
  '/services/buyer-inspection/forest-park',
  '/services/buyer-inspection/lilburn',
  '/services/commercial-property-inspection/alpharetta',
  '/services/commercial-property-inspection/carrollton',
  '/services/commercial-property-inspection/decatur',
  '/services/commercial-property-inspection/duluth',
  '/services/commercial-property-inspection/milton',
  '/services/commercial-property-inspection/norcross',
  '/services/mold-testing/canton',
  '/services/mold-testing/dallas',
  '/services/mold-testing/fayetteville',
  '/services/new-construction-inspection/brooks',
  '/services/new-construction-inspection/cartersville',
  '/services/new-construction-inspection/duluth',
  '/services/pool-inspection/woodstock',
  '/services/pre-drywall-inspection/alpharetta',
  '/services/pre-listing-inspection/powder-springs',
  '/services/radon-testing/acworth',
  '/services/radon-testing/alpharetta',
  '/services/sewer-scope-inspection/austell',
  '/services/sewer-scope-inspection/canton',
  '/services/sewer-scope-inspection/griffin',
  '/services/termite-inspection/smyrna',
]);

export const PROTECTED_CITY_GUIDE_SLUGS = new Set([...CORE_METRO_CITIES, 'chattahoochee-hills']);

export function shouldIndexServiceCity(serviceSlug, citySlug) {
  return (
    (serviceSlug === 'buyer-inspection' && CORE_METRO_CITIES.has(citySlug)) ||
    PROTECTED_SERVICE_CITY_PATHS.has(`/services/${serviceSlug}/${citySlug}`)
  );
}

export function shouldIndexCityGuide(citySlug) {
  return PROTECTED_CITY_GUIDE_SLUGS.has(citySlug);
}