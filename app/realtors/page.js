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
        text: 'We hold active Metro Atlanta board memberships and active SUPRA eKEY access. Just book the inspection and share the lockbox info or address. We\'ll access the home, complete the inspection, and lock up behind us.',
      },
    },
    {
      '@type': 'Question',
      name: 'How long do your dual inspections take?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Time on site scales with the home\'s square footage, age, and foundation so nothing gets rushed. Two certified inspectors divide structural and mechanical checks in parallel, keeping showing windows smooth for sellers and getting your report out the same day.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does the complimentary Utilities Plus service benefit agents?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Setting up utilities is one of the biggest headaches during a move. Your buyers get free access to Utilities Plus so one short call compares local options and sets up power, gas, water, internet, and security before move-in.',
      },
    },
    {
      '@type': 'Question',
      name: 'What happens if a defect is found after closing?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Every standard buyer inspection includes our free $10,000 Elite Master Warranty ($0 deductible) plus InterNACHI\'s $25,000 Honor Guarantee. If a covered appliance, HVAC, plumbing, structural item, or roof leak shows up within 90 days of closing (or 120 days of inspection), your buyer has real financial backing.',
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
