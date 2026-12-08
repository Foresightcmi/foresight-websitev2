import RealtorsClient from './RealtorsClient';

export const metadata = {
  title: { absolute: 'Realtor VIP Program | Home Inspector Atlanta | Foresight' },
  description: 'Join Foresight Home Inspections\' Realtor VIP Program in Metro Atlanta. SUPRA eKEY access, two-inspector CMI team, amendment builder & $35,000 protection.',
  keywords: ['Realtor Partner Program', 'Atlanta real estate agent inspections', 'SUPRA key access home inspector Atlanta', 'Certified Master Inspector Georgia', 'Utility Concierge real estate', 'Foresight Home Inspections realtors', 'Metro Atlanta home inspector'],
  alternates: { canonical: 'https://www.fhinspectionsatl.com/realtors' },
  openGraph: {
    title: 'Realtor VIP Program | Home Inspector Atlanta | Foresight',
    description: 'Close transactions faster with Foresight\'s dual-inspector team. Active SUPRA eKEY access, CMI-led inspections, and $35,000 protection included.',
    url: 'https://www.fhinspectionsatl.com/realtors',
    type: 'website',
    images: [{ url: 'https://www.fhinspectionsatl.com/opengraph-image', width: 1200, height: 630, alt: 'Realtor VIP Partner Program | Foresight Home Inspections' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Realtor VIP Program | Home Inspector Atlanta | Foresight',
    description: 'Join Foresight Home Inspections\' Realtor VIP Program in Metro Atlanta. SUPRA eKEY access, two-inspector CMI team, amendment builder & $35,000 protection.',
    images: ['https://www.fhinspectionsatl.com/opengraph-image'],
  },
};

const realtorsFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  url: 'https://www.fhinspectionsatl.com/realtors',
  isPartOf: { '@id': 'https://www.fhinspectionsatl.com/#website' },
  about: { '@id': 'https://www.fhinspectionsatl.com/#business' },
  dateModified: '2026-12-05',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How do we coordinate SUPRA lockbox entry?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Foresight is fully integrated with active Metro Atlanta board memberships and carries active SUPRA eKEY access. You simply schedule the inspection and enter the SUPRA lockbox serial number or property address. We will obtain keys directly, perform the inspection, and securely relock the home.',
      },
    },
    {
      '@type': 'Question',
      name: 'How long do your dual inspections take?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Because we send two fully-certified inspectors to every job, we complete the physical scanning with property-scaled parallel thoroughness—giving every system dedicated focus without solo-inspector fatigue while helping minimize inconvenience to listing sellers.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does the complimentary Utilities Plus service benefit agents?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Utility setup is one of the most stressful parts of moving. By offering your buyers complimentary access to Utilities Plus through Foresight, we take that burden off their plate. Your buyers get one dedicated call to compare local rates and connect water, gas, power, internet, and home security before move-in.',
      },
    },
    {
      '@type': 'Question',
      name: 'What happens if a defect is found after closing?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Every standard buyer inspection we conduct is backed by a complimentary $10,000 Elite Master Inspection Warranty with $0 deductible. If a major covered appliance, structural component, major HVAC/plumbing element, or roof leak manifests within 90 days of closing (or 120 days of inspection), your client is financially protected. This dramatically reduces post-closing conflict for the real estate agent!',
      },
    },
  ],
};

export default function RealtorsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(realtorsFaqSchema).replace(/</g, '\\u003c') }}
      />
      <RealtorsClient />
      <div style={{ background: '#0F172A', color: '#94A3B8', textAlign: 'center', padding: '0.75rem 1rem', fontSize: '0.82rem', borderTop: '1px solid #1E293B' }}>
        Metro Atlanta Realtor Partner Program &bull; Last updated: December 2026
      </div>
    </>
  );
}
