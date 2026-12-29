/**
 * Deterministic <60-char <title>, <158-char <meta description>, Anti-Cannibalization,
 * and Schema.org Offer builder grounded in data/truth.json (zero fake $345 on Call for Quote).
 */

export function clampTitle(title, maxLen = 60) {
  const clean = String(title || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const withoutBrand = clean
    .replace(/\s*\|\s*Foresight(?:\s+Home\s+Inspections)?$/i, '')
    .replace(/\s*[—-]\s*Foresight(?:\s+Home\s+Inspections)?$/i, '')
    .trim();
  if (withoutBrand.length >= 24 && withoutBrand.length <= maxLen) return withoutBrand;
  const candidate = withoutBrand.length > maxLen ? withoutBrand : clean;
  const sliced = candidate.slice(0, maxLen);
  const wordCut = sliced.replace(/\s+\S*$/, '').replace(/[\s|,:;—&-]+$/, '').trim();
  return wordCut.length >= 16 ? wordCut : sliced.replace(/[\s|,:;—&-]+$/, '').trim();
}

export function clampDescription(desc, maxLen = 158) {
  const clean = String(desc || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 1);
  const lastPeriod = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '));
  if (lastPeriod >= 95) return slice.slice(0, lastPeriod + 1).trim();
  return `${slice.replace(/\s+\S*$/, '').replace(/[,;:\s-]+$/, '')}.`;
}

const PROTECTED_BUYER_CITY_SLUGS = new Set([
  'forest park', 'lilburn'
]);

export function buildServiceCitySeoMeta(serviceData, cityName) {
  const slug = serviceData.slug;
  const price = serviceData.price;
  const cityKey = String(cityName || '').trim().toLowerCase();
  let candidates = [];

  if (slug === 'buyer-inspection') {
    if (PROTECTED_BUYER_CITY_SLUGS.has(cityKey)) {
      candidates = [
        `4.8★ Home Inspection ${cityName}, GA | From $345 (2-CMI)`,
        `4.8★ Home Inspection ${cityName}, GA | From $345`,
        `4.8★ Home Inspection ${cityName} | From $345`,
        `Home Inspection ${cityName}, GA | From $345`
      ];
    } else {
      candidates = [
        `2-Inspector Home Inspection ${cityName}, GA | From $345`,
        `2-Inspector Home Inspection ${cityName} | From $345`,
        `4.8★ Home Inspection ${cityName}, GA | From $345`,
        `Home Inspection ${cityName}, GA | From $345`
      ];
    }
  } else if (slug === '11-month-warranty-inspection') {
    candidates = [
      `11-Month Builder Warranty Inspection ${cityName} | From $345`,
      `11-Month Builder Warranty ${cityName}, GA | From $345`,
      `11-Month Builder Warranty ${cityName} | From $345`,
      `11-Month Warranty ${cityName} | From $345`
    ];
  } else if (slug === 'commercial-property-inspection') {
    candidates = [
      `4.8★ Commercial Inspection ${cityName}, GA | Commercial PCA`,
      `4.8★ Commercial Inspection ${cityName} | Commercial PCA`,
      `4.8★ Commercial PCA ${cityName}, GA | Call Quote`
    ];
  } else if (slug === 'pre-drywall-inspection') {
    candidates = [
      `4.8★ Pre-Drywall Inspection ${cityName}, GA | From $275`,
      `4.8★ Pre-Drywall Inspection ${cityName} | From $275`,
      `4.8★ Pre-Drywall ${cityName}, GA | From $275`
    ];
  } else if (slug === 'new-construction-inspection') {
    candidates = [
      `4.8★ New Construction Inspection ${cityName} | From $345`,
      `4.8★ New Build Inspection ${cityName}, GA | From $345`,
      `4.8★ New Build Inspection ${cityName} | From $345`
    ];
  } else if (slug === 'pre-listing-inspection') {
    candidates = [
      `4.8★ Pre-Listing Inspection ${cityName}, GA | From $345`,
      `4.8★ Pre-Listing Inspection ${cityName} | From $345`,
      `4.8★ Seller Inspection ${cityName} | From $345`
    ];
  } else {
    const rawTitle = String(serviceData.metaTitle || '').replace(/{city}/g, cityName).replace(/\*/g, '').trim();
    const fallbackBadge = price === 'Call for Quote' ? 'CMI Team' : price;
    candidates = [
      rawTitle,
      `4.8★ ${serviceData.name} ${cityName} | ${fallbackBadge}`,
      `4.8★ ${cityName} ${serviceData.name}`.slice(0, 60)
    ];
  }

  const title = candidates.find((c) => c && c.length <= 60) || candidates[candidates.length - 1].slice(0, 60).trim();
  let rawDesc = String(serviceData.metaDescription || '').replace(/{city}/g, cityName);
  if (slug === '11-month-warranty-inspection') {
    rawDesc = rawDesc.replace(/warranty home inspections/gi, 'builder warranty inspections');
  }
  const description = clampDescription(rawDesc, 158);
  return { title, description };
}

const SITE_URL = 'https://www.fhinspectionsatl.com';
const DEFAULT_OG_IMAGE = `${SITE_URL}/opengraph-image`;

export function buildSocialMeta({
  title,
  description,
  url,
  image,
  imageAlt,
  type = 'website',
}) {
  let imageUrl = DEFAULT_OG_IMAGE;
  if (typeof image === 'string' && image.trim()) {
    const trimmed = image.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      imageUrl = trimmed;
    } else {
      imageUrl = `${SITE_URL}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
    }
  }
  return {
    openGraph: {
      title,
      description,
      url,
      siteName: 'Foresight Home Inspections',
      locale: 'en_US',
      type,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt || title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };
}

export function buildServiceCityOfferSchema(serviceData, canonicalUrl, cityName) {
  if (!serviceData?.price || serviceData.price === 'Call for Quote') return undefined;
  const numMatch = String(serviceData.price).match(/\d+/);
  if (!numMatch) return undefined;
  const priceVal = `${numMatch[0]}.00`;
  return {
    '@type': 'Offer',
    price: priceVal,
    priceCurrency: 'USD',
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: priceVal,
      priceCurrency: 'USD',
      unitText: 'starting',
      description: serviceData.priceDetails
    },
    priceValidUntil: '2027-12-31',
    validThrough: '2027-12-31',
    validFrom: '2026-01-01',
    availability: 'https://schema.org/InStock',
    url: canonicalUrl,
    areaServed: { '@type': 'City', name: cityName }
  };
}
