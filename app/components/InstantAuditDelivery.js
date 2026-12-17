'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function InstantAuditDelivery() {
  const [auditData, setAuditData] = useState(null);
  const [verifying, setVerifying] = useState(true);
  const [paymentVerified, setPaymentVerified] = useState(false);
  const [sessionDetails, setSessionDetails] = useState(null);
  const [copiedStip, setCopiedStip] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [exportingTxt, setExportingTxt] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('foresight:last_audit:v1');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.defects && parsed.defects.length > 0) {
          setAuditData(parsed);
        }
      }
    } catch (e) {
      console.warn('Could not read evaluation data from localStorage:', e);
    }

    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');
    if (!sessionId) {
      setVerifying(false);
      setPaymentVerified(false);
      return;
    }

    fetch(`/api/checkout/verify?session_id=${encodeURIComponent(sessionId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data && data.paid) {
          setPaymentVerified(true);
          setSessionDetails(data);
        } else {
          setPaymentVerified(false);
        }
      })
      .catch(() => setPaymentVerified(false))
      .finally(() => setVerifying(false));
  }, []);

  if (verifying) {
    return (
      <div style={{ background: 'rgba(15, 23, 42, 0.85)', border: '1px solid rgba(212, 175, 55, 0.35)', borderRadius: '14px', padding: '1.5rem', marginBottom: '2rem', color: '#FDE047', fontWeight: 700, fontSize: '0.9rem' }}>
        Verifying your encrypted Stripe payment session...
      </div>
    );
  }

  if (!paymentVerified) {
    return (
      <div style={{ background: 'rgba(15, 23, 42, 0.85)', border: '1px solid rgba(245, 158, 11, 0.45)', borderRadius: '14px', padding: '1.5rem', marginBottom: '2rem', textAlign: 'left' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#FBBF24', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>
          Stripe Session Verification Required
        </div>
        <p style={{ fontSize: '0.86rem', color: '#CBD5E1', margin: '0 0 1rem', lineHeight: 1.5 }}>
          To unlock your branded PDF exhibit, CSV worksheet, and Georgia Repair Amendment wording, complete the $49 instant checkout on the calculator page (or open the confirmation link sent to your email).
        </p>
        <Link href="/repair-credit-calculator" style={{ display: 'inline-block', background: '#D4AF37', color: '#0F172A', padding: '8px 16px', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 800, textDecoration: 'none' }}>
          Open $49 Repair Cost Exhibit Tool &rarr;
        </Link>
      </div>
    );
  }

  if (!auditData) {
    return (
      <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1.5px solid rgba(16, 185, 129, 0.45)', borderRadius: '14px', padding: '1.5rem', marginBottom: '2rem', textAlign: 'left' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#34D399', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>
          Payment Verified &bull; ${sessionDetails?.amountPaid || '49.00'} Paid
        </div>
        <p style={{ fontSize: '0.88rem', color: '#E2E8F0', margin: 0, lineHeight: 1.55 }}>
          Thank you, <strong>{sessionDetails?.clientName || 'Valued Buyer'}</strong>. Your payment for <strong>{sessionDetails?.propertyAddress || 'your property'}</strong> is confirmed. If you opened this link on a different device than the one you uploaded your report on, re-upload your PDF on the calculator or reply to your confirmation email and we&apos;ll help right away.
        </p>
      </div>
    );
  }

  const { propertyInfo = {}, defects = [], calculations = {}, pricingIndex = {} } = auditData;
  const fmt = (n) => `$${Math.round(Number(n) || 0).toLocaleString()}`;

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedStip(true);
    setTimeout(() => setCopiedStip(false), 2500);
  };

  const handleDownload = async (format) => {
    const isPdf = format === 'pdf';
    const isCsv = format === 'csv';
    if (isPdf) setExportingPdf(true);
    else if (isCsv) setExportingCsv(true);
    else setExportingTxt(true);

    try {
      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format, propertyInfo, defects, strategy: 'balanced' }),
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Foresight_Repair_Cost_Exhibit_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Unable to generate file export. Please try printing or copying the stipulation directly.');
    } finally {
      if (isPdf) setExportingPdf(false);
      else if (isCsv) setExportingCsv(false);
      else setExportingTxt(false);
    }
  };

  return (
    <div style={{ background: 'rgba(15, 23, 42, 0.85)', border: '2px solid #D4AF37', borderRadius: '16px', padding: '1.75rem', textAlign: 'left', marginBottom: '2rem', boxShadow: '0 10px 35px rgba(212, 175, 55, 0.2)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '1rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: '#10B981' }} />
          <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#D4AF37', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'monospace' }}>
            Payment Verified (${sessionDetails?.amountPaid || '49.00'}) &bull; Instant Downloads Ready
          </span>
        </div>
        <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
          Region: {pricingIndex.region || 'Metro Atlanta (x1.04)'}
        </span>
      </div>

      <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#FFFFFF', margin: '0 0 0.5rem' }}>
        Your Repair Cost Benchmark Worksheet &amp; Sample Amendment Wording
      </h2>
      <p style={{ fontSize: '0.85rem', color: '#CBD5E1', margin: '0 0 1rem', lineHeight: 1.5 }}>
        Extracted from the inspection report you supplied and indexed to Metro Atlanta licensed trade labor averages and materials benchmarks.
      </p>
      {sessionDetails?.serviceType === 'cmi-reviewed-audit' && (
        <div style={{ background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.45)', borderRadius: '10px', padding: '0.85rem 1rem', marginBottom: '1.25rem', fontSize: '0.82rem', color: '#A7F3D0', lineHeight: 1.5 }}>
          <strong style={{ color: '#34D399' }}>CMI Personal Review Included ($99 Tier):</strong> Your instant PDF &amp; CSV exhibit is unlocked below right now. Certified Master Inspector Christopher Boykin will also personally review your submitted report and follow up <strong>Same Business Day / Next Business Morning</strong>.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div style={{ background: 'rgba(0,0,0,0.4)', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: '0.7rem', color: '#94A3B8', textTransform: 'uppercase', fontWeight: 700 }}>Active Defects</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#FFFFFF' }}>{defects.length} Items</div>
        </div>
        <div style={{ background: 'rgba(0,0,0,0.4)', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: '0.7rem', color: '#94A3B8', textTransform: 'uppercase', fontWeight: 700 }}>Low Estimate</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#38BDF8', fontFamily: 'monospace' }}>{fmt(calculations.totalLow)}</div>
        </div>
        <div style={{ background: 'rgba(212, 175, 55, 0.1)', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(212, 175, 55, 0.4)' }}>
          <div style={{ fontSize: '0.7rem', color: '#D4AF37', textTransform: 'uppercase', fontWeight: 800 }}>Median Demand</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#D4AF37', fontFamily: 'monospace' }}>{fmt(calculations.totalMedian)}</div>
        </div>
        <div style={{ background: 'rgba(0,0,0,0.4)', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: '0.7rem', color: '#94A3B8', textTransform: 'uppercase', fontWeight: 700 }}>High Estimate</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#F43F5E', fontFamily: 'monospace' }}>{fmt(calculations.totalHigh)}</div>
        </div>
      </div>

      <div style={{ maxHeight: '220px', overflowY: 'auto', background: 'rgba(0,0,0,0.5)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', padding: '0.75rem', marginBottom: '1.25rem' }}>
        {defects.map((d, i) => (
          <div key={d.id || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < defects.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none', fontSize: '0.8rem' }}>
            <div style={{ maxWidth: '70%' }}>
              <div style={{ fontWeight: 700, color: '#FFFFFF' }}>{i + 1}. {d.title}</div>
              <div style={{ fontSize: '0.7rem', color: '#94A3B8' }}>{d.tradeType} &bull; {d.severity}</div>
            </div>
            <div style={{ textAlign: 'right', fontWeight: 800, color: '#D4AF37', fontFamily: 'monospace' }}>{fmt(d.costMedian)}</div>
          </div>
        ))}
      </div>

      {calculations.garF404Stipulation && (
        <div style={{ background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '10px', padding: '1rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.75rem', color: '#D4AF37', fontWeight: 800, textTransform: 'uppercase' }}>
              Repair Amendment Special Stipulation (For Your Realtor):
            </span>
            <button type="button" onClick={() => handleCopy(calculations.garF404Stipulation)} style={{ background: '#D4AF37', color: '#0F172A', border: 'none', borderRadius: '6px', padding: '4px 10px', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}>
              {copiedStip ? '✓ Copied to Clipboard!' : 'Copy Clause'}
            </button>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#CBD5E1', fontStyle: 'italic', margin: 0, lineHeight: 1.45 }}>
            &ldquo;{calculations.garF404Stipulation}&rdquo;
          </p>
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button type="button" onClick={() => handleDownload('pdf')} disabled={exportingPdf} style={{ padding: '10px 18px', borderRadius: '8px', background: 'linear-gradient(135deg, #D4AF37 0%, #B89628 100%)', border: 'none', color: '#0F172A', fontWeight: 900, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {exportingPdf ? 'Generating PDF...' : 'Download Branded PDF Exhibit'}
        </button>
        <button type="button" onClick={() => handleDownload('csv')} disabled={exportingCsv} style={{ padding: '10px 16px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10B981', color: '#34D399', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {exportingCsv ? 'Generating CSV...' : 'Download CSV Worksheet'}
        </button>
        <button type="button" onClick={() => handleDownload('txt')} disabled={exportingTxt} style={{ padding: '10px 16px', borderRadius: '8px', background: 'rgba(56, 189, 248, 0.15)', border: '1px solid #38BDF8', color: '#38BDF8', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {exportingTxt ? 'Generating TXT...' : 'Download TXT Summary'}
        </button>
      </div>
      <p style={{ fontSize: '0.7rem', color: '#64748B', margin: '1rem 0 0', lineHeight: 1.45 }}>
        Informational cost benchmarks only—not a binding contractor bid, physical inspection, or legal advice. Based solely on the third-party report supplied. Have your licensed Georgia real estate broker or closing attorney review any amendment wording and obtain written bids from licensed contractors before closing.
      </p>
    </div>
  );
}
