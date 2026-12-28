import ContactClient from './ContactClient';

export const metadata = {
  title: { absolute: 'Schedule a Home Inspection Atlanta | Contact Foresight' },
  description: 'Reach Foresight Home Inspections for two-inspector home inspections across Metro Atlanta. Call (678) 480-2110 or book your appointment online.',
  keywords: ['Contact Foresight Home Inspections', 'schedule home inspection Atlanta', 'book home inspector Lithonia GA', 'home inspection phone number Atlanta', 'inspect@foresightcmi.com'],
  alternates: { canonical: 'https://www.fhinspectionsatl.com/contact' },
  openGraph: {
    title: 'Schedule a Home Inspection Atlanta | Contact Foresight',
    description: 'Reach Foresight Home Inspections for two-inspector home inspections across Metro Atlanta. Call 678-480-2110 or book online.',
    url: 'https://www.fhinspectionsatl.com/contact',
    type: 'website',
    images: [{ url: 'https://www.fhinspectionsatl.com/opengraph-image', width: 1200, height: 630, alt: 'Contact Foresight Home Inspections Atlanta' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Schedule a Home Inspection Atlanta | Contact Foresight',
    description: 'Reach Foresight Home Inspections for two-inspector home inspections across Metro Atlanta. Call (678) 480-2110 or book your appointment online.',
    images: ['https://www.fhinspectionsatl.com/opengraph-image'],
  },
};

const contactSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ContactPage',
      name: 'Contact Foresight Home Inspections',
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#aeo-direct-answer'] },
      url: 'https://www.fhinspectionsatl.com/contact',
      isPartOf: {
        '@type': 'WebSite',
        '@id': 'https://www.fhinspectionsatl.com/#website',
      },
      description: 'Contact page for Foresight Home Inspections, LLC — Certified Master Inspector-led dual home inspections in Metro Atlanta, Georgia.',
      mainEntity: {
        '@id': 'https://www.fhinspectionsatl.com/#business',
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: 'How quickly can I schedule an inspection?', acceptedAnswer: { '@type': 'Answer', text: 'In most cases, we can get two inspectors out within 24 to 48 hours. During busy spring and summer weeks, booking 3 to 5 days ahead gives you more time slots. You can book online anytime or call (678) 480-2110.' } },
        { '@type': 'Question', name: 'What areas does Foresight Home Inspections serve?', acceptedAnswer: { '@type': 'Answer', text: 'We serve 87 cities across 20 Metro Atlanta counties, including Atlanta, Sandy Springs, Alpharetta, Johns Creek, Roswell, Marietta, Decatur, Lawrenceville, Duluth, Suwanee, Peachtree City, McDonough, and Covington.' } },
        { '@type': 'Question', name: 'How long does a home inspection take?', acceptedAnswer: { '@type': 'Answer', text: 'Time on site depends on your home\'s square footage, age, and foundation so nothing gets rushed. One inspector focuses on the roof, exterior, attic, and structure while the second checks electrical, plumbing, and HVAC. You get double the thoroughness without solo-inspector fatigue.' } },
        { '@type': 'Question', name: 'Can I attend the inspection?', acceptedAnswer: { '@type': 'Answer', text: 'Yes, we want you there. We\'ll walk you through what we find on site, explain what matters most, and answer your questions in plain English. Seeing the house alongside your inspectors is the easiest way to understand its condition.' } },
      ],
    },
  ],
};

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema).replace(/</g, '\\u003c') }}
      />
      <ContactClient />
    </>
  );
}
