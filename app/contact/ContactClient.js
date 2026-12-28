'use client';
import Link from 'next/link';
import { useState } from 'react';

export default function ContactClient() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);
    
    const formData = {
      name: e.target.name.value,
      phone: e.target.phone.value,
      email: e.target.email.value,
      address: e.target.address?.value || '',
      preferredDate: e.target.preferredDate?.value || '',
      message: e.target.message.value,
      _hp: e.target._hp?.value || '',
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitStatus('success');
        e.target.reset();
      } else {
        setSubmitStatus('error');
      }
    } catch (error) {
      setSubmitStatus('error');
    }
    
    setIsSubmitting(false);
  };

  return (
    <>
      <section className="section bg-dark text-white text-center" style={{ padding: '6rem 0' }}>
        <div className="container">
          <p className="slogan-heading">
            &ldquo;Hindsight is expensive... <span className="slogan-accent">call Foresight!</span>&rdquo;
          </p>
          <h1 style={{ color: '#FFFFFF', textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>Contact Foresight</h1>
          <p style={{ color: '#F1F5F9', maxWidth: '600px', margin: '0 auto', fontSize: '1.15rem', lineHeight: 1.7, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            Under contract with a tight Georgia due-diligence clock? We&apos;ll help you get two certified inspectors on site fast so you can buy with clear numbers.
          </p>
        </div>
      </section>

      <section className="section bg-gray-light">
        <div className="container">
          <div style={{ maxWidth: '860px', margin: '0 auto 3rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>How fast can I schedule a two-inspector home inspection in Metro Atlanta?</h2>
            <p id="aeo-direct-answer" style={{ margin: '0 0 1.25rem', fontSize: '1.05rem', lineHeight: 1.65, color: 'var(--color-gray-dark)' }}>
              In most cases, we can get two certified inspectors out within 24 to 48 hours. During busy spring and summer weeks, book 3 to 5 days ahead for more time slots. Our phone line at (678) 480-2110 is open Monday, Tuesday, Thursday, Friday, and Saturday from 8 AM to 8 PM, and Wednesday from 8 AM to 7 PM. Sunday is by appointment only. Online booking at /quote runs 24/7, so you can pick a slot any hour of the day. Every inspection sends two certified inspectors, led by CMI Christopher Boykin (#MICB-1082), and your $35,000 in protection carries a $0 deductible. Reports usually arrive the same day or within 24 hours. Tell us your due-diligence deadline when you call, and we&apos;ll work backward from it to find the earliest opening. We cover 87 cities across 20 Metro Atlanta counties, within a 50-mile radius. Questions before you book? Ask us anything.
            </p>
            <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-lg)', background: 'var(--color-white)', boxShadow: 'var(--shadow-md)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.95rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--color-gray-light)' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Day or channel</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Hours or contact</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--color-gray-light)' }}>
                    <td style={{ padding: '0.65rem 1rem' }}>Mon–Tue &amp; Thu–Sat</td>
                    <td style={{ padding: '0.65rem 1rem' }}>8 AM – 8 PM</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--color-gray-light)' }}>
                    <td style={{ padding: '0.65rem 1rem' }}>Wednesday</td>
                    <td style={{ padding: '0.65rem 1rem' }}>8 AM – 7 PM</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--color-gray-light)' }}>
                    <td style={{ padding: '0.65rem 1rem' }}>Sunday</td>
                    <td style={{ padding: '0.65rem 1rem' }}>By Appointment Only</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--color-gray-light)' }}>
                    <td style={{ padding: '0.65rem 1rem' }}>Phone</td>
                    <td style={{ padding: '0.65rem 1rem' }}><a href="tel:+16784802110">(678) 480-2110</a></td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.65rem 1rem' }}>Online booking</td>
                    <td style={{ padding: '0.65rem 1rem' }}>24/7 at <a href="/quote">/quote</a></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ background: 'var(--color-white)', padding: '2rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', marginBottom: '3rem', borderLeft: '4px solid var(--color-red)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 500px' }}>
              <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Ready to Book Online?</h2>
              <p style={{ color: 'var(--color-gray-dark)', margin: 0 }}>Skip phone tag. You can schedule your two-inspector home inspection online right now for any home size across Metro Atlanta.</p>
            </div>
            <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.125rem' }}>
              Schedule Your Inspection Online &rarr;
            </a>
          </div>

          <div className="grid grid-2" style={{ gap: '4rem' }}>
            <div>
              <h2 style={{ marginBottom: '1.5rem' }}>Direct Contact Information</h2>
              <p style={{ marginBottom: '2rem', fontSize: '1.125rem', color: 'var(--color-gray-dark)' }}>
                Rather talk through the house first? Call us, send an email, or grab a time slot online.
              </p>
              
              <div className="card" style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '0.75rem', color: 'var(--color-red)' }}>Phone</h3>
                <a href="tel:678-480-2110" style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-dark)', display: 'block', marginBottom: '0.75rem' }}>
                  (678) 480-2110
                </a>
                <a href="tel:678-480-2110" className="btn btn-outline" style={{ display: 'inline-block', padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}>
                  Tap to Call Now
                </a>
              </div>
              
              <div className="card" style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '0.75rem', color: 'var(--color-red)' }}>Email</h3>
                <a href="mailto:inspect@foresightcmi.com" style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--color-dark)' }}>
                  inspect@foresightcmi.com
                </a>
              </div>
              
              <div className="card" style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', color: 'var(--color-red)' }}>Business Hours</h3>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  <li style={{ marginBottom: '0.5rem', fontWeight: 500 }}>Mon, Tue, Thu, Fri, Sat: 8:00 AM – 8:00 PM</li>
                  <li style={{ marginBottom: '0.5rem', fontWeight: 500 }}>Wednesday: 8:00 AM – 7:00 PM</li>
                  <li style={{ marginBottom: '0.5rem', fontWeight: 500 }}>Sunday: By Appointment Only</li>
                  <li style={{ fontSize: '0.85rem', color: 'var(--color-gray-dark)', marginTop: '0.5rem' }}>24/7 Online Self-Scheduling Always Available</li>
                </ul>
              </div>

              <div className="card" style={{ background: 'var(--color-dark)', color: 'var(--color-white)', textAlign: 'center', padding: '1.75rem' }}>
                <h3 style={{ color: 'var(--color-white)', marginBottom: '0.5rem', fontSize: '1.25rem' }}>Want Your Exact Price First?</h3>
                <p style={{ color: 'var(--color-gray-mid)', fontSize: '0.95rem', marginBottom: '1.25rem' }}>Check your exact inspection fee by square footage, home age, and foundation in about 30 seconds.</p>
                <Link href="/quote" className="btn btn-primary" style={{ display: 'inline-block', padding: '0.75rem 1.5rem', fontSize: '1rem' }}>
                  Check Your Price Quote &rarr;
                </Link>
              </div>
            </div>

            <div className="card card-premium">
              <h2 style={{ marginBottom: '1.5rem' }}>Send Us a Message</h2>
              {submitStatus === 'success' ? (
                <div style={{ padding: '2rem', textAlign: 'center', background: 'rgba(16, 185, 129, 0.08)', border: '2px solid #10b981', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 900, color: '#10b981', marginBottom: '0.5rem' }}>✓</div>
                  <h3 style={{ marginBottom: '0.75rem', color: 'var(--color-dark)', fontSize: '1.4rem' }}>We Got Your Request</h3>
                  <p style={{ color: 'var(--color-gray-dark)', fontSize: '0.95rem', lineHeight: 1.5, maxWidth: '500px', margin: '0 auto 1.25rem' }}>
                    Thanks for reaching out to Foresight Home Inspections. Online messages start as <strong>tentative requests</strong>. Our office will review your details and call or text you within <strong>20 minutes</strong> with your confirmation and inspection agreement. Once you confirm, you&apos;ll submit the 50% deposit and signed agreement to lock your slot. The remaining 50% is due at completion before report release.
                  </p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-gray-dark)', margin: '0 0 1.5rem 0' }}>
                    Need a confirmed time right away? Call our dispatch line directly at <a href="tel:678-480-2110" style={{ color: 'var(--color-red)', fontWeight: 700 }}>678-480-2110</a>.
                  </p>
                  <button onClick={() => setSubmitStatus(null)} className="btn btn-outline" style={{ display: 'inline-block' }}>Send Another Message</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {/* Invisible Honeypot to trap automated bot crawlers */}
                  <div style={{ display: 'none', position: 'absolute', left: '-9999px', opacity: 0, height: 0, width: 0, overflow: 'hidden' }} aria-hidden="true">
                    <label htmlFor="company_website_url">Leave blank</label>
                    <input type="text" id="company_website_url" name="_hp" tabIndex="-1" autoComplete="off" defaultValue="" />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="name">Full Name (Required)</label>
                    <input type="text" id="name" name="name" autoComplete="name" className="form-control" placeholder="e.g. Jane Doe" required />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label className="form-label" htmlFor="phone">Phone Number (Required)</label>
                      <input type="tel" id="phone" name="phone" autoComplete="tel" className="form-control" placeholder="(678) 000-0000" required />
                    </div>
                    <div>
                      <label className="form-label" htmlFor="email">Email Address (Required)</label>
                      <input type="email" id="email" name="email" autoComplete="email" className="form-control" placeholder="jane@example.com" required />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label className="form-label" htmlFor="address">Property Address / City (Any Size)</label>
                      <input type="text" id="address" name="address" autoComplete="street-address" className="form-control" placeholder="e.g. 123 Main St, Atlanta, GA" />
                    </div>
                    <div>
                      <label className="form-label" htmlFor="preferredDate">Requested Inspection Date</label>
                      <input type="text" id="preferredDate" name="preferredDate" className="form-control" placeholder="e.g. Tomorrow 9 AM or Thursday" />
                    </div>
                  </div>
                  <div>
                    <label className="form-label" htmlFor="message">Message / Inspection Questions (Required)</label>
                    <textarea id="message" name="message" className="form-control" rows="4" placeholder="Tell us about the property, square footage, add-ons (Pool, Termite, Radon), or any questions..." required></textarea>
                  </div>

                  <div style={{ 
                    background: 'rgba(211, 47, 47, 0.05)', 
                    border: '1px solid rgba(211, 47, 47, 0.2)', 
                    borderRadius: 'var(--radius-sm)', 
                    padding: '0.85rem 1rem', 
                    fontSize: '0.825rem', 
                    color: 'var(--color-gray-dark)', 
                    lineHeight: 1.45 
                  }}>
                    <strong>How Online Requests Work:</strong> Online contact forms start as tentative requests. We&apos;ll review your home details and reach out within 20 minutes with your confirmation and agreement. You&apos;ll pay the 50% deposit and sign after we confirm your slot, with the other 50% due when we finish before report release. Sunday is By Appointment Only. Add-ons like Pool, Termite, Radon, or Sewer Scope are coordinated alongside your primary inspection.
                  </div>

                  {submitStatus === 'error' && (
                    <p style={{ color: 'var(--color-red)', fontWeight: 500 }}>Something went wrong sending your message. Please try again or call us directly at 678-480-2110.</p>
                  )}
                  <button type="submit" className="btn btn-primary" disabled={isSubmitting} style={{ width: '100%', padding: '1rem', fontSize: '1.125rem', opacity: isSubmitting ? 0.7 : 1 }}>
                    {isSubmitting ? 'Sending...' : 'Send Message / Request &rarr;'}
                  </button>
                </form>
              )}
              <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                 <p style={{ color: 'var(--color-gray-dark)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Want an instant price estimate?</p>
                 <Link href="/quote" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Calculate Your Instant Quote &rarr;</Link>
              </div>
            </div>
          </div>

          {/* Google Maps Embed & Location Details — Critical for Local Pack Ranking */}
          <div style={{ marginTop: '4rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Where We Work Across Metro Atlanta</h2>
              <p style={{ color: 'var(--color-gray-dark)', fontSize: '1.05rem', maxWidth: '650px', margin: '0 auto' }}>
                We&apos;re based in Lithonia, GA, and send two-inspector teams across 87 Metro Atlanta cities every day.
              </p>
            </div>
            
            <div className="card" style={{ padding: '1rem', overflow: 'hidden', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--color-gray-light)' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'stretch' }}>
                <div style={{ flex: '1 1 450px', minHeight: '380px', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                  <iframe
                    src="https://maps.google.com/maps?q=Atlanta,%20GA&t=&z=10&ie=UTF8&iwloc=&output=embed"
                    width="100%"
                    height="100%"
                    style={{ border: 0, minHeight: '380px', width: '100%' }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Foresight Home Inspections Service Area"
                  ></iframe>
                </div>

                <div style={{ flex: '1 1 320px', padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'inline-block', background: 'var(--color-red-light)', color: 'var(--color-red)', fontWeight: 700, padding: '0.35rem 0.85rem', borderRadius: 'var(--radius-full)', fontSize: '0.825rem', marginBottom: '1rem' }}>
                      HEADQUARTERS & DISPATCH
                    </div>
                    <h3 style={{ color: 'var(--color-dark)', marginBottom: '0.75rem', fontSize: '1.4rem' }}>Foresight Home Inspections, LLC</h3>
                    <address style={{ fontStyle: 'normal', lineHeight: 1.8, fontSize: '1.05rem', color: 'var(--color-gray-dark)' }}>
                      <strong style={{ color: 'var(--color-dark)' }}>Serving Metro Atlanta</strong><br />
                      and surrounding areas<br /><br />
                      <a href="tel:678-480-2110" style={{ fontWeight: 700, color: 'var(--color-red)', fontSize: '1.15rem', display: 'inline-block', marginBottom: '0.25rem' }}>
                        (678) 480-2110
                      </a><br />
                      <a href="mailto:inspect@foresightcmi.com" style={{ color: 'var(--color-dark)', fontWeight: 500 }}>
                        inspect@foresightcmi.com
                      </a>
                    </address>
                  </div>

                  <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f8fafc', borderRadius: 'var(--radius-md)', fontSize: '0.925rem', borderLeft: '4px solid var(--color-red)' }}>
                    <strong style={{ color: 'var(--color-dark)', display: 'block', marginBottom: '0.35rem' }}>Business Hours:</strong>
                    <div style={{ lineHeight: 1.6, color: 'var(--color-gray-dark)' }}>
                      Mon, Tue, Thu, Fri, Sat: <strong>8:00 AM – 8:00 PM</strong><br />
                      Wednesday: <strong>8:00 AM – 7:00 PM</strong><br />
                      Sunday: <strong>By Appointment Only</strong>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-red)', fontWeight: 600, display: 'block', marginTop: '0.5rem' }}>
                      24/7 Online Self-Scheduling Always Active
                    </span>
                  </div>

                  <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Atlanta+GA"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                      style={{ flex: '1 1 180px', padding: '0.75rem 1rem', textAlign: 'center', fontSize: '0.925rem' }}
                    >
                      Open in Google Maps &rarr;
                    </a>
                    <Link
                      href="/service-areas"
                      className="btn btn-outline"
                      style={{ flex: '1 1 140px', padding: '0.75rem 1rem', textAlign: 'center', fontSize: '0.925rem' }}
                    >
                      Service Areas &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* FAQ Section for Contact Page */}
          <div style={{ marginTop: '4rem', maxWidth: '800px', margin: '4rem auto 0' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Frequently Asked Questions</h2>
            
            <details style={{ marginBottom: '1rem', background: 'var(--color-white)', borderRadius: 'var(--radius-md)', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', cursor: 'pointer' }}>
              <summary style={{ fontWeight: 600, fontSize: '1.05rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                How quickly can I schedule an inspection?
                <span style={{ color: 'var(--color-red)', fontWeight: 'bold' }}>+</span>
              </summary>
              <p style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7, fontSize: '0.975rem' }}>
                In most cases, we can get two inspectors out within 24 to 48 hours. During busy spring and summer weeks, booking 3 to 5 days ahead gives you more time slots. You can book online anytime or call (678) 480-2110.
              </p>
            </details>

            <details style={{ marginBottom: '1rem', background: 'var(--color-white)', borderRadius: 'var(--radius-md)', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', cursor: 'pointer' }}>
              <summary style={{ fontWeight: 600, fontSize: '1.05rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                What areas does Foresight Home Inspections serve?
                <span style={{ color: 'var(--color-red)', fontWeight: 'bold' }}>+</span>
              </summary>
              <p style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7, fontSize: '0.975rem' }}>
                We serve 87 cities across 20 Metro Atlanta counties, including Atlanta, Sandy Springs, Alpharetta, Johns Creek, Roswell, Marietta, Decatur, Lawrenceville, Duluth, Suwanee, Peachtree City, McDonough, and Covington. See our full <Link href="/service-areas" style={{ color: 'var(--color-red)', fontWeight: 600 }}>service areas directory</Link>.
              </p>
            </details>

            <details style={{ marginBottom: '1rem', background: 'var(--color-white)', borderRadius: 'var(--radius-md)', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', cursor: 'pointer' }}>
              <summary style={{ fontWeight: 600, fontSize: '1.05rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                How long does a home inspection take?
                <span style={{ color: 'var(--color-red)', fontWeight: 'bold' }}>+</span>
              </summary>
              <p style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7, fontSize: '0.975rem' }}>
                Time on site depends on your home&apos;s square footage, age, and foundation so nothing gets rushed. One inspector focuses on the roof, exterior, attic, and structure while the second checks electrical, plumbing, and HVAC. You get double the thoroughness without solo-inspector fatigue.
              </p>
            </details>

            <details style={{ marginBottom: '1rem', background: 'var(--color-white)', borderRadius: 'var(--radius-md)', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', cursor: 'pointer' }}>
              <summary style={{ fontWeight: 600, fontSize: '1.05rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                Can I attend the inspection?
                <span style={{ color: 'var(--color-red)', fontWeight: 'bold' }}>+</span>
              </summary>
              <p style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7, fontSize: '0.975rem' }}>
                Yes, we want you there. We&apos;ll walk you through what we find on site, explain what matters most, and answer your questions in plain English. Seeing the house alongside your inspectors is the easiest way to understand its condition.
              </p>
            </details>
          </div>
        </div>
      </section>
    </>
  );
}
