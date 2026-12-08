import PressClient from './PressClient';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const metadata = {
  title: 'Press & Media Kit | Christopher Boykin CMI | Atlanta Building Science Expert',
  description: 'Media room for Christopher Boykin, CMI and founder of Foresight Home Inspections. On-record commentary on Georgia building science and due diligence.',
  keywords: [
    'Christopher Boykin CMI press kit',
    'Atlanta real estate expert source',
    'building science expert Georgia',
    'home inspection media quotes',
    'due diligence expert Atlanta',
    'radon red clay building expert'
  ],
  alternates: {
    canonical: `${SITE_URL}/press`,
  },
  openGraph: {
    title: 'Press & Media Center | Christopher Boykin CMI | Foresight Home Inspections',
    description: 'Expert commentary, on-record quotes, and media resources on Georgia building science, real estate contracts, and home safety.',
    url: `${SITE_URL}/press`,
    type: 'website',
    images: [
      {
        url: `${SITE_URL}/images/Christopher_Boykin.jpg`,
        width: 1024,
        height: 614,
        alt: 'Christopher Boykin, Certified Master Inspector in Metro Atlanta',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Press & Media Kit | Christopher Boykin CMI | Atlanta Building Science Expert',
    description: 'Media room for Christopher Boykin, CMI and founder of Foresight Home Inspections. On-record commentary on Georgia building science and due diligence.',
    images: [`${SITE_URL}/images/Christopher_Boykin.jpg`],
  },
};

const pressSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/press#webpage`,
      url: `${SITE_URL}/press`,
      name: 'Press & Media Kit | Christopher Boykin CMI',
      dateModified: '2026-12-05',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#business` },
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-christopher-boykin`,
      name: 'Christopher Boykin',
      jobTitle: 'Certified Master Inspector',
      honorificSuffix: 'CMI',
      description: 'Founder and lead Certified Master Inspector at Foresight Home Inspections, LLC. Expert source for Southeastern building science, residential safety diagnostics, and Georgia real estate contract due diligence.',
      url: `${SITE_URL}/about/christopher-boykin`,
      telephone: '+1-678-480-2110',
      email: 'inspect@foresightcmi.com',
      image: `${SITE_URL}/images/Christopher_Boykin.jpg`,
      worksFor: {
        '@type': 'HomeAndConstructionBusiness',
        '@id': `${SITE_URL}/#business`,
        name: 'Foresight Home Inspections, LLC',
        image: `${SITE_URL}/images/Logopng.png`,
        url: SITE_URL,
        telephone: '+1-678-480-2110',
        priceRange: '$295 - $985',
        address: {
          '@type': 'PostalAddress',
          streetAddress: '1816 South Deshon Road',
          addressLocality: 'Lithonia',
          addressRegion: 'GA',
          postalCode: '30058',
          addressCountry: 'US',
        },
      },
      hasCredential: [
        {
          '@type': 'EducationalOccupationalCredential',
          credentialCategory: 'Professional Certification',
          name: 'Certified Master Inspector (CMI)',
          recognizedBy: {
            '@type': 'Organization',
            name: 'Master Inspector Certification Board',
          },
        },
        {
          '@type': 'EducationalOccupationalCredential',
          credentialCategory: 'Professional Certification',
          name: 'Certified Professional Inspector (CPI)',
          recognizedBy: {
            '@type': 'Organization',
            name: 'InterNACHI',
          },
        },
      ],
      knowsAbout: [
        'Residential Building Science',
        'Georgia Red Clay Foundation Dynamics',
        'Polybutylene Plumbing Hazards',
        'Radon Gas in North Georgia Granite Bedrock',
        'Crawlspace Moisture and Mold Remediation',
        'GAR Contract Due Diligence Timelines',
        'Thermal Imaging Diagnostic Inspections',
        'Sewer Lateral Video Inspections'
      ],
    },
    {
      '@type': 'ContactPoint',
      '@id': `${SITE_URL}/press#media-contact`,
      contactType: 'press inquiries',
      telephone: '+1-678-480-2110',
      email: 'inspect@foresightcmi.com',
      availableLanguage: ['en'],
      hoursAvailable: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday'
        ],
        opens: '08:00',
        closes: '20:00'
      }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: SITE_URL,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Press & Media Kit',
          item: `${SITE_URL}/press`,
        },
      ],
    },
  ],
};

export default function PressPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pressSchema).replace(/</g, '\\u003c') }}
      />
      <PressClient />
      <div style={{ background: '#0F172A', color: '#94A3B8', textAlign: 'center', padding: '0.75rem 1rem', fontSize: '0.82rem', borderTop: '1px solid #1E293B' }}>
        Media Kit &amp; Building Science Commentary &bull; Last updated: December 2026
      </div>
    </>
  );
}
