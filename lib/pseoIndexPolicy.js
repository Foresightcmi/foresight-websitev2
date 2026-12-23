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

// Buyer-decision and educational comparisons kept indexable; 11 rival-name
// foresight-vs-* pages stay HTTP 200 live with noindex,follow to avoid
// self-promotional comparison footprints.
export const INDEXABLE_COMPARISON_SLUGS = new Set([
  'best-home-inspectors-atlanta-2026',
  'two-inspector-team-vs-single-inspector',
  '11-month-warranty-vs-builder-walkthrough',
  'pre-purchase-inspection-vs-bank-appraisal',
  'thermal-imaging-vs-standard-visual-inspection',
  'new-construction-inspection-vs-county-building-inspector',
  'truth-about-100k-home-inspection-warranties',
  'realtor-list-of-3-inspector-comparison',
]);

// Union of all 22 neighborhoods earning >= 1 GSC impression (56d ending 2026-12-20)
// plus 6 core Metro Atlanta anchor enclaves not yet in that set (28 total vs 77).
export const INDEXABLE_NEIGHBORHOOD_SLUGS = new Set([
  // 22 GSC-proven clusters
  'woodstock-towne-lake-eagle-watch',
  'hamilton-mill-chateau-elan-northeast',
  'peachtree-city-golf-cart-villages',
  'grant-park',
  'druid-hills',
  'smoke-rise-main-street-stone-mountain',
  'eagles-landing-lake-dow-henry',
  'brookhaven-ashford-park-historic-club',
  'powder-springs-lost-mountain-seven-springs',
  'peachtree-corners-amberfield-river-station',
  'acworth-brookstone-lake-acworth',
  'riverside-chastain-sandy-springs',
  'east-cobb-subdivisions',
  'brookwood-summit-chase-snellville',
  'oakhurst-winnona-park-decatur',
  'ansley-park',
  'honey-creek-lake-capri-conyers',
  'arabia-mountain-panola-stonecrest',
  'lawrenceville-tribble-mill-collins-hill',
  'country-club-of-the-south-johns-creek',
  'summergrove-serenbe-trilith-south',
  'smoke-rise-lavista-park-dekalb',
  // 6 core Metro Atlanta anchor enclaves
  'inman-park',
  'virginia-highland',
  'buckhead-tuxedo-park',
  'candler-park',
  'windward-alpharetta',
  'sugarloaf-country-club',
]);

export function shouldIndexServiceCity(serviceSlug, citySlug) {
  return (
    (serviceSlug === 'buyer-inspection' && CORE_METRO_CITIES.has(citySlug)) ||
    PROTECTED_SERVICE_CITY_PATHS.has(`/services/${serviceSlug}/${citySlug}`)
  );
}

export function shouldIndexCityGuide(citySlug) {
  return PROTECTED_CITY_GUIDE_SLUGS.has(citySlug);
}

export function shouldIndexComparison(slug) {
  return INDEXABLE_COMPARISON_SLUGS.has(slug);
}

export function shouldIndexNeighborhood(slug) {
  return INDEXABLE_NEIGHBORHOOD_SLUGS.has(slug);
}