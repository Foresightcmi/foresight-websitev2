'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const METRO_ATLANTA_SLUGS = {
  'acworth': 'acworth', 'alpharetta': 'alpharetta', 'atlanta': 'atlanta', 'austell': 'austell',
  'avondale estates': 'avondale-estates', 'berkeley lake': 'berkeley-lake', 'between': 'between',
  'brookhaven': 'brookhaven', 'brooks': 'brooks', 'buckhead': 'atlanta', 'buford': 'buford',
  'canton': 'canton', 'carrollton': 'carrollton', 'cartersville': 'cartersville', 'chamblee': 'chamblee',
  'chattahoochee hills': 'chattahoochee-hills', 'clarkston': 'clarkston', 'college park': 'college-park',
  'conyers': 'conyers', 'covington': 'covington', 'cumming': 'cumming', 'dacula': 'dacula',
  'dallas': 'dallas', 'decatur': 'decatur', 'doraville': 'doraville', 'douglasville': 'douglasville',
  'duluth': 'duluth', 'dunwoody': 'dunwoody', 'east point': 'east-point', 'fairburn': 'fairburn',
  'fayetteville': 'fayetteville', 'forest park': 'forest-park', 'gainesville': 'gainesville',
  'good hope': 'good-hope', 'grantville': 'grantville', 'grayson': 'grayson', 'griffin': 'griffin',
  'hampton': 'hampton', 'hapeville': 'hapeville', 'haralson': 'haralson', 'jersey': 'jersey',
  'johns creek': 'johns-creek', 'jonesboro': 'jonesboro', 'kennesaw': 'kennesaw',
  'lawrenceville': 'lawrenceville', 'lilburn': 'lilburn', 'lithonia': 'lithonia',
  'locust grove': 'locust-grove', 'loganville': 'loganville', 'mansfield': 'mansfield',
  'marietta': 'marietta', 'mcdonough': 'mcdonough', 'midtown': 'atlanta', 'milton': 'milton',
  'monroe': 'monroe', 'moreland': 'moreland', 'morrow': 'morrow', 'mountain park': 'mountain-park',
  'newborn': 'newborn', 'newnan': 'newnan', 'norcross': 'norcross', 'oxford': 'oxford',
  'palmetto': 'palmetto', 'peachtree city': 'peachtree-city', 'peachtree corners': 'peachtree-corners',
  'pine lake': 'pine-lake', 'porterdale': 'porterdale', 'powder springs': 'powder-springs',
  'redan': 'redan', 'roswell': 'roswell', 'sandy springs': 'sandy-springs', 'senoia': 'senoia',
  'sharpsburg': 'sharpsburg', 'smyrna': 'smyrna', 'snellville': 'snellville', 'south fulton': 'south-fulton',
  'stockbridge': 'stockbridge', 'stone mountain': 'stone-mountain', 'stonecrest': 'stonecrest',
  'sugar hill': 'sugar-hill', 'suwanee': 'suwanee', 'tucker': 'tucker', 'turin': 'turin',
  'tyrone': 'tyrone', 'union city': 'union-city', 'vinings': 'smyrna', 'walnut grove': 'walnut-grove',
  'winder': 'winder', 'woodstock': 'woodstock', 'woolsey': 'woolsey'
};

const SLUG_TO_CITY_LABEL = Object.entries(METRO_ATLANTA_SLUGS).reduce((acc, [label, slug]) => {
  if (!acc[slug] || label.replace(/\s+/g, '-') === slug) {
    acc[slug] = label;
  }
  return acc;
}, {});

const formatSlugLabel = (slug) => slug.replace(/-/g, ' ').trim();

export default function GeoCityClientUpdater() {
  const pathname = usePathname();

  useEffect(() => {
    const applyLocation = ({ label, href }) => {
      const pill = document.getElementById('geo-trust-city-pill');
      const labelEl = document.getElementById('geo-trust-city-label') || pill;
      if (pill && labelEl && href && label) {
        pill.setAttribute('href', href);
        labelEl.textContent = label;
      }
    };

    if (pathname) {
      const segments = pathname.split('/').filter(Boolean);
      const routeCitySlug =
        (segments[0] === 'services' && segments.length === 3 ? segments[2] : null) ||
        (segments[0] === 'service-areas' && segments.length === 2 && segments[1] !== 'counties' ? segments[1] : null);
      if (routeCitySlug && SLUG_TO_CITY_LABEL[routeCitySlug]) {
        applyLocation({
          label: `ACTIVE IN ${SLUG_TO_CITY_LABEL[routeCitySlug].toUpperCase()}, GA \u2192`,
          href: `/services/buyer-inspection/${routeCitySlug}`,
        });
        return;
      }
      if (segments[0] === 'service-areas' && segments[1] === 'counties' && segments[2]) {
        applyLocation({
          label: `ACTIVE IN ${formatSlugLabel(segments[2]).toUpperCase()}, GA \u2192`,
          href: `/service-areas/counties/${segments[2]}`,
        });
        return;
      }
      if (segments[0] === 'neighborhoods' && segments[1]) {
        applyLocation({
          label: `ACTIVE IN ${formatSlugLabel(segments[1]).toUpperCase()} \u2192`,
          href: `/neighborhoods/${segments[1]}`,
        });
        return;
      }
    }

    try {
      const cached = sessionStorage.getItem('foresight_geo_city_v2');
      if (cached) {
        applyLocation(JSON.parse(cached));
        return;
      }
    } catch {}

    if (typeof navigator !== 'undefined' && /Googlebot|bingbot|bot|crawl|spider|slurp|lighthouse|pagespeed|headless/i.test(navigator.userAgent || '')) {
      return;
    }

    let cancelled = false;
    const fetchLocation = async () => {
      try {
        const res = await fetch('/api/geo');
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (data && data.region === 'GA' && data.city) {
          const rawCity = data.city.toLowerCase().replace(/%20/g, ' ').replace(/-/g, ' ').trim();
          const slug = METRO_ATLANTA_SLUGS[rawCity];
          if (slug && !cancelled) {
            const matched = {
              label: `ACTIVE IN ${rawCity.toUpperCase()}, GA \u2192`,
              href: `/services/buyer-inspection/${slug}`,
            };
            applyLocation(matched);
            try { sessionStorage.setItem('foresight_geo_city_v2', JSON.stringify(matched)); } catch {}
          }
        }
      } catch {}
    };

    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(fetchLocation, { timeout: 1200 });
      return () => { cancelled = true; window.cancelIdleCallback(idleId); };
    }
    const timer = setTimeout(fetchLocation, 900);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [pathname]);

  return null;
}
