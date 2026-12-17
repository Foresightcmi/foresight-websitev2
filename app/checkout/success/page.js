import Link from 'next/link';
import InstantAuditDelivery from '../../components/InstantAuditDelivery';

export const metadata = {
  title: 'Order Confirmed | Foresight Home Inspections Atlanta',
  description: 'Your payment has been received. Our Certified Master Inspector team is processing your report evaluation.',
  alternates: { canonical: 'https://www.fhinspectionsatl.com/checkout/success' },
  robots: { index: false, follow: false },
};

export default function CheckoutSuccessPage() {
  return (
    <main style={{ backgroundColor: '#0B1120', color: '#F8FAFC', minHeight: '100vh', padding: '4rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ maxWidth: '680px', width: '100%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '16px', padding: '2.5rem 2rem', textAlign: 'center', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
        
        {/* Animated Checkmark Circle */}
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.15)', border: '2px solid #10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: '#10B981', fontSize: '2rem' }}>
          ✓
        </div>

        <div style={{ display: 'inline-block', padding: '4px 12px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '9999px', fontSize: '0.75rem', color: '#34D399', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '1rem', textTransform: 'uppercase' }}>
          Request Confirmed • Due Diligence Evaluation
        </div>

        <h1 style={{ fontSize: '2rem', fontWeight: 900, margin: '0 0 1rem', color: '#FFFFFF', letterSpacing: '-0.02em' }}>
          Your Due Diligence Evaluation Is Confirmed
        </h1>

        <p style={{ fontSize: '0.95rem', color: '#CBD5E1', lineHeight: 1.6, margin: '0 0 2rem' }}>
          Thanks for trusting Foresight Home Inspections. We&apos;ve run your findings against <strong>regional Metro Atlanta contractor pricing indices</strong> so you have clear numbers before due diligence ends.
        </p>

        {/* Dynamic Instant Delivery Card (if pre-analyzed in browser) */}
        <InstantAuditDelivery />

        {/* 4-Step Process Timeline */}
        <div style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '12px', padding: '1.5rem', textAlign: 'left', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '0.85rem', color: '#D4AF37', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 1rem', fontWeight: 800 }}>
            How To Use Your Exhibit Right Now:
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem', color: '#94A3B8' }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              <span style={{ color: '#10B981', fontWeight: 800 }}>1.</span>
              <span><strong>Download the Branded PDF:</strong> Click &ldquo;Download Branded PDF Exhibit&rdquo; above to get your itemized Metro Atlanta trade cost schedule.</span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <span style={{ color: '#10B981', fontWeight: 800 }}>2.</span>
              <span><strong>Copy the Amendment Wording:</strong> Send the Georgia Repair Amendment clause and PDF directly to your buyer&apos;s agent.</span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <span style={{ color: '#10B981', fontWeight: 800 }}>3.</span>
              <span><strong>Adjust Line Items in CSV:</strong> Open the CSV worksheet in Excel or Google Sheets if you want to remove minor items or tweak your ask.</span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <span style={{ color: '#10B981', fontWeight: 800 }}>4.</span>
              <span><strong>Receipt Sent:</strong> A confirmation email with your permanent order link has been sent to your inbox.</span>
            </div>
          </div>
        </div>

        {/* Post-Purchase Collection Point: Need a Physical Re-Inspection or Specialty Scan? */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.12), rgba(15, 23, 42, 0.85))',
          border: '1px solid rgba(212, 175, 55, 0.45)',
          borderRadius: '12px',
          padding: '1.25rem 1.5rem',
          textAlign: 'left',
          marginBottom: '1.75rem'
        }}>
          <div style={{ fontSize: '0.75rem', color: '#D4AF37', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
            → Need On-Site Verification Before Due Diligence Ends?
          </div>
          <p style={{ fontSize: '0.85rem', color: '#E2E8F0', margin: '0 0 0.85rem 0', lineHeight: 1.5 }}>
            If your outside inspector didn&apos;t scope the sewer line or test for radon, mold, or unincorporated DeKalb low-flow compliance, you can request an on-site check below:
          </p>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link
              href="/quote?sewer=true"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)', color: '#FFFFFF', padding: '0.5rem 0.85rem', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700, textDecoration: 'none' }}
            >
              Sewer Scope Camera (Call for Quote) &rarr;
            </Link>
            <Link
              href="/quote?radon=true"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)', color: '#FFFFFF', padding: '0.5rem 0.85rem', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700, textDecoration: 'none' }}
            >
              48-Hr Radon Monitoring (Call for Quote) &rarr;
            </Link>
            <Link
              href="/quote"
              style={{ background: '#D4AF37', color: '#0F172A', padding: '0.5rem 0.85rem', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 800, textDecoration: 'none' }}
            >
              Full 2-Inspector Evaluation (From $345) &rarr;
            </Link>
          </div>
        </div>

        {/* Urgent Questions */}
        <div style={{ fontSize: '0.85rem', color: '#94A3B8', marginBottom: '2rem' }}>
          Need to attach additional photos, disclosures, or have an immediate contingency deadline?<br />
          Call or text Christopher Boykin, CMI® directly at{' '}
          <a href="tel:6784802110" style={{ color: '#38BDF8', fontWeight: 700, textDecoration: 'none' }}>
            (678) 480-2110
          </a>
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            href="/"
            style={{
              padding: '12px 24px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #D4AF37 0%, #B89628 100%)',
              color: '#0F172A',
              fontWeight: 800,
              fontSize: '0.9rem',
              textDecoration: 'none'
            }}
          >
            Return to Homepage
          </Link>
          <Link
            href="/repair-credit-calculator"
            style={{
              padding: '12px 20px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#FFFFFF',
              fontWeight: 600,
              fontSize: '0.9rem',
              textDecoration: 'none'
            }}
          >
            Back to Calculator
          </Link>
        </div>

      </div>
    </main>
  );
}
