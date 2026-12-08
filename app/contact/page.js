import ContactClient from './ContactClient';

export const metadata = {
  title: { absolute: 'Schedule a Home Inspection Atlanta | Contact Foresight' },
  description: 'Contact Foresight Home Inspections for Certified Master Inspector-led dual home inspections in Metro Atlanta. Call (678) 480-2110 or book online.',
  keywords: ['Contact Foresight Home Inspections', 'schedule home inspection Atlanta', 'book home inspector Lithonia GA', 'home inspection phone number Atlanta', 'inspect@foresightcmi.com'],
  alternates: { canonical: 'https://www.fhinspectionsatl.com/contact' },
  openGraph: {
    title: 'Schedule a Home Inspection Atlanta | Contact Foresight',
    description: 'Reach Foresight Home Inspections — Atlanta\'s Certified Master Inspector-led dual home inspection team. Call 678-480-2110 or book online.',
    url: 'https://www.fhinspectionsatl.com/contact',
    type: 'website',
    images: [{ url: 'https://www.fhinspectionsatl.com/opengraph-image', width: 1200, height: 630, alt: 'Contact Foresight Home Inspections Atlanta' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Schedule a Home Inspection Atlanta | Contact Foresight',
    description: 'Contact Foresight Home Inspections for Certified Master Inspector-led dual home inspections in Metro Atlanta. Call (678) 480-2110 or book online.',
    images: ['https://www.fhinspectionsatl.com/opengraph-image'],
  },
};

const contactSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ContactPage',
      name: 'Contact Foresight Home Inspections',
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
        { '@type': 'Question', name: 'How quickly can I schedule an inspection?', acceptedAnswer: { '@type': 'Answer', text: 'In most cases, Foresight can schedule your inspection within 24-48 hours of booking. During peak season, we recommend booking 3-5 days in advance.' } },
        { '@type': 'Question', name: 'What areas does Foresight Home Inspections serve?', acceptedAnswer: { '@type': 'Answer', text: 'Foresight Home Inspections serves 87 cities across 20 Metro Atlanta counties.' } },
        { '@type': 'Question', name: 'How long does a home inspection take?', acceptedAnswer: { '@type': 'Answer', text: 'On-site time scales naturally with your home\'s square footage, age, and foundation type so nothing is ever rushed, while two certified inspectors working simultaneously deliver double the diagnostic thoroughness without solo-inspector fatigue.' } },
        { '@type': 'Question', name: 'Can I attend the inspection?', acceptedAnswer: { '@type': 'Answer', text: 'Absolutely. We encourage all clients to attend. Our inspectors will walk you through key findings in real-time and answer any questions.' } },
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
