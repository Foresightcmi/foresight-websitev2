import ReviewClient from './ReviewClient';

export const metadata = {
  title: { absolute: 'Leave a Review | Foresight Home Inspections' },
  description: 'Share your home inspection experience with Foresight Home Inspections. Your feedback helps Metro Atlanta homebuyers find a trusted, thorough inspection team.',
  alternates: {
    canonical: 'https://www.fhinspectionsatl.com/review',
  },
  openGraph: {
    title: 'Leave a Review | Foresight Home Inspections',
    description: 'Share your home inspection experience with Foresight Home Inspections in Metro Atlanta.',
    url: 'https://www.fhinspectionsatl.com/review',
    type: 'website',
    images: [{ url: 'https://www.fhinspectionsatl.com/opengraph-image', width: 1200, height: 630, alt: 'Leave a Review | Foresight Home Inspections' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Leave a Review | Foresight Home Inspections',
    description: 'Share your home inspection experience with Foresight Home Inspections. Your feedback helps Metro Atlanta homebuyers find a trusted, thorough inspection team.',
    images: ['https://www.fhinspectionsatl.com/opengraph-image'],
  },
};

export default function ReviewPage() {
  return <ReviewClient />;
}
