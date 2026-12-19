import fs from 'fs';
import path from 'path';
import Link from 'next/link';

export default function LatestPosts() {
  let posts = [];
  try {
    const dataPath = path.join(process.cwd(), 'data', 'posts.json');
    const fileContents = fs.readFileSync(dataPath, 'utf8');
    const allPosts = JSON.parse(fileContents);

    allPosts.sort((a, b) => new Date(b.date) - new Date(a.date));
    posts = allPosts.slice(0, 3);
  } catch (error) {
    console.error('Error loading posts for LatestPosts component:', error);
  }

  return (
    <section className="section lp-sec">
      <div className="container">
        <div className="lp-header">
          <span className="badge lp-badge">From Our Blog</span>
          <h2 className="lp-h2">Latest Home Inspection Insights</h2>
          <p className="lp-lead">
            Expert advice, tips, and insights for homebuyers and real estate professionals.
          </p>
        </div>

        <div className="lp-grid">
          {posts.map((post) => (
            <div key={post.slug} className="lp-card">
              <div className="lp-card-body">
                {post.category && <span className="lp-cat">{post.category}</span>}
                <h3 className="lp-h3">
                  <Link prefetch={false} href={`/blog/${post.slug}`} className="lp-title-link">
                    {post.title}
                  </Link>
                </h3>
                {post.date && (
                  <div className="lp-date">
                    {new Date(post.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                )}
                <div className="lp-more-wrap">
                  <Link prefetch={false} href={`/blog/${post.slug}`} aria-label={`Read More: ${post.title}`} className="lp-more">
                    Read More <span className="lp-arrow" aria-hidden="true">&rarr;</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="lp-all-wrap">
          <Link prefetch={false} href="/blog" className="lp-all">
            View All Articles &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
