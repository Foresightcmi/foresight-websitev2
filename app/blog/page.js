import fs from 'fs';
import path from 'path';
import Link from 'next/link';

export const metadata = {
  title: 'Home Inspection Guides & Expert Tips | Atlanta GA',
  description: 'Plain-spoken Metro Atlanta home inspection guides, buyer tips, and seller prep checklists from Certified Master Inspector Christopher Boykin.',
  openGraph: {
    title: 'Home Inspection Guides & Expert Tips | Atlanta GA',
    description: 'Plain-spoken Metro Atlanta home inspection guides, buyer tips, and seller prep checklists from Certified Master Inspector Christopher Boykin.',
    url: 'https://www.fhinspectionsatl.com/blog',
    type: 'website',
    images: [{ url: 'https://www.fhinspectionsatl.com/opengraph-image', width: 1200, height: 630, alt: 'Foresight Home Inspections Blog & Guides' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Home Inspection Guides & Expert Tips | Atlanta GA',
    description: 'Plain-spoken Metro Atlanta home inspection guides, buyer tips, and seller prep checklists from Certified Master Inspector Christopher Boykin.',
    images: ['https://www.fhinspectionsatl.com/opengraph-image'],
  },
  alternates: {
    canonical: 'https://www.fhinspectionsatl.com/blog',
  },
};

// Map original post categories into 3 hub topics for topical authority
const HUB_CATEGORY_MAP = {
  'Buyer Tips': 'Buyer Guides',
  'Pricing & Value': 'Buyer Guides',
  'Inspection Insights': 'Buyer Guides',
  'New Construction': 'Buyer Guides',
  'Home Buying Tips': 'Buyer Guides',
  'Health & Safety': 'Home Safety & Checks',
  'Technology': 'Home Safety & Checks',
  'Advanced Diagnostics': 'Home Safety & Checks',
  'Specialty Checks': 'Home Safety & Checks',
  'HVAC & Inspection Tech': 'Home Safety & Checks',
  'Foundation & Structure': 'Home Safety & Checks',
  'Exterior & Moisture Checks': 'Home Safety & Checks',
  'Basement & Drainage Checks': 'Home Safety & Checks',
  'New Construction & HVAC': 'Buyer Guides',
  'Air Quality & Mold Testing': 'Home Safety & Checks',
  'Plumbing & Mechanical': 'Home Safety & Checks',
  'Framing & Crawlspace Checks': 'Home Safety & Checks',
  'Home Protection': 'Home Safety & Checks',
  'Specialty Inspections': 'Home Safety & Checks',
  'Historic Homes': 'Home Safety & Checks',
  'Home Selling': 'Seller & Agent Resources',
  'Trending Topic': 'Seller & Agent Resources',
};

const HUB_SECTIONS = [
  {
    hub: 'Buyer Guides',
    heading: 'Buyer Guides: What Every Atlanta Home Buyer Needs to Know',
    description: "Buying your first place or your next investment? These guides walk you through inspection costs, red flags, and repair credits across Metro Atlanta.",
  },
  {
    hub: 'Home Safety & Checks',
    heading: 'Home Safety and Checks: Protecting Your Family and Your Home',
    description: "From radon gas and wet crawlspaces to thermal scans and sewer cameras, see what hidden issues show up in Georgia homes and what they mean for you.",
  },
  {
    hub: 'Seller & Agent Resources',
    heading: 'Seller and Agent Resources: Market Trends and Transaction Insights',
    description: "See what inspectors find most often in Metro Atlanta homes so sellers and agents can fix surprises early and keep closings on track.",
  },
];

export default function Blog() {
  const filePath = path.join(process.cwd(), 'data', 'posts.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  const posts = JSON.parse(fileContents);

  // Sort by date descending
  const sortedPosts = [...posts].sort((a, b) => new Date(b.date) - new Date(a.date));
  const featuredPost = sortedPosts[0];
  const remainingPosts = sortedPosts.slice(1);

  // Group remaining posts by hub category
  const groupedPosts = {};
  HUB_SECTIONS.forEach(section => {
    groupedPosts[section.hub] = [];
  });
  remainingPosts.forEach(post => {
    const hub = HUB_CATEGORY_MAP[post.category] || 'Seller & Agent Resources';
    if (groupedPosts[hub]) {
      groupedPosts[hub].push(post);
    }
  });

  const blogListSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": "https://www.fhinspectionsatl.com/blog#blog",
    "name": "Foresight Home Inspections Blog",
    "description": "Plain-spoken home inspection guides, buyer tips, and seller prep checklists for Metro Atlanta homeowners and agents.",
    "url": "https://www.fhinspectionsatl.com/blog",
    "image": "https://www.fhinspectionsatl.com/images/Logopng.png",
    "publisher": {
      "@type": "HomeAndConstructionBusiness",
      "@id": "https://www.fhinspectionsatl.com/#business",
      "name": "Foresight Home Inspections, LLC"
    },
    "blogPost": sortedPosts.map(post => ({
      "@type": "BlogPosting",
      "headline": post.title,
      "description": post.description,
      "datePublished": post.date,
      "dateModified": post.dateModified || post.date,
      "image": "https://www.fhinspectionsatl.com/images/Logopng.png",
      "author": {
        "@type": "Person",
        "@id": "https://www.fhinspectionsatl.com/#person-christopher-boykin",
        "name": "Christopher Boykin"
      },
      "publisher": {
        "@id": "https://www.fhinspectionsatl.com/#business"
      },
      "url": `https://www.fhinspectionsatl.com/blog/${post.slug}`
    }))
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogListSchema).replace(/</g, '\\u003c') }}
      />

      {/* Hero Section */}
      <section className="section bg-dark text-white text-center" style={{ padding: '6rem 0' }}>
        <div className="container">
          <h1 style={{ color: '#FFFFFF', textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>Atlanta Home Inspection Guides, Tips, and Expert Insights</h1>
          <p style={{ color: '#F1F5F9', maxWidth: '700px', margin: '1rem auto 0', fontSize: '1.15rem', lineHeight: 1.7, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            After 1,000+ Metro Atlanta inspections, we share the plain-spoken tips that help buyers, sellers, and agents avoid costly surprises.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.75rem' }}>
            <Link href="/quote" className="btn btn-primary" style={{ minHeight: '44px' }}>Get Instant Quote (From $345)</Link>
            <a href="tel:678-480-2110" data-call-source="blog_hero" className="btn btn-outline" style={{ borderColor: 'var(--color-gold)', color: 'var(--color-gold)', fontWeight: 700, minHeight: '44px' }}>Call (678) 480-2110</a>
          </div>
        </div>
      </section>

      <section className="section bg-gray-light">
        <div className="container">
          {/* Featured Post */}
          {featuredPost && (
            <Link href={`/blog/${featuredPost.slug}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block', marginBottom: '3rem' }}>
              <div className="card card-premium" style={{ padding: '3rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
                  <span className="badge">Latest</span>
                  <span className="badge" style={{ background: 'transparent', color: 'var(--color-gray)', border: '1px solid var(--color-gray-mid)' }}>{HUB_CATEGORY_MAP[featuredPost.category] || featuredPost.category}</span>
                </div>
                <h2 style={{ marginBottom: '1rem', fontSize: '2rem' }}>{featuredPost.title}</h2>
                <p style={{ color: 'var(--color-gray-dark)', marginBottom: '1rem', fontSize: '1.1rem', lineHeight: 1.6 }}>
                  {featuredPost.description}
                </p>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', color: 'var(--color-gray)' }}>
                  <span>{featuredPost.author}</span>
                  <span>|</span>
                  <time dateTime={featuredPost.date}>
                    {new Date(featuredPost.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </time>
                </div>
                <span style={{ display: 'inline-block', marginTop: '1.5rem', fontWeight: 600, color: 'var(--color-red)' }}>Read Full Article →</span>
              </div>
            </Link>
          )}

          {/* Hub Category Sections */}
          {HUB_SECTIONS.map(section => {
            const sectionPosts = groupedPosts[section.hub];
            if (!sectionPosts || sectionPosts.length === 0) return null;

            return (
              <div key={section.hub} style={{ marginBottom: '3rem' }}>
                {/* Hub Section Header */}
                <div style={{ marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '3px solid var(--color-red)' }}>
                  <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{section.heading}</h2>
                  <p style={{ color: 'var(--color-gray-dark)', fontSize: '1rem', lineHeight: 1.6, maxWidth: '800px' }}>
                    {section.description}
                  </p>
                </div>

                {/* Posts Grid */}
                <div className="grid grid-3">
                  {sectionPosts.map(post => (
                    <Link key={post.slug} href={`/blog/${post.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <span className="badge" style={{ alignSelf: 'flex-start', marginBottom: '1rem' }}>{HUB_CATEGORY_MAP[post.category] || post.category}</span>
                        <h3 style={{ marginBottom: '0.75rem', fontSize: '1.25rem', lineHeight: 1.3 }}>{post.title}</h3>
                        <p style={{ color: 'var(--color-gray-dark)', marginBottom: '1rem', fontSize: '0.95rem', flex: 1 }}>
                          {post.description}
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--color-gray-mid)' }}>
                          <time dateTime={post.date} style={{ color: 'var(--color-gray)', fontSize: '0.85rem' }}>
                            {new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </time>
                          <span style={{ fontWeight: 600, color: 'var(--color-red)', fontSize: '0.9rem' }}>Read →</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}

          {/* CTA */}
          <div className="card" style={{ marginTop: '3rem', textAlign: 'center', background: 'var(--color-dark)', color: 'var(--color-white)', borderColor: 'transparent' }}>
            <h3 style={{ color: 'var(--color-white)', marginBottom: '1rem' }}>Got a Question About a House?</h3>
            <p style={{ color: 'var(--color-gray-mid)', marginBottom: '1.5rem' }}>
              Call or message Certified Master Inspector® Christopher Boykin and our team. We&apos;re happy to talk through what we see in Metro Atlanta homes.
            </p>
            <Link href="/contact" className="btn btn-primary">Ask Our Inspection Team</Link>
          </div>
        </div>
      </section>
    </>
  );
}
