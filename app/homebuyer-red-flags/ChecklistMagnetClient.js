'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import './checklist-magnet.css';

const STAGES = [
  'Buying a Home',
  'New Construction / Pre-Drywall',
  '11-Month Builder Warranty',
  'Georgia Realtor',
];

const CHECKLIST_ITEMS = [
  {
    title: 'Crawlspace moisture & floor joists',
    detail: 'Watch for musty odors, sagging vapor barriers, or standing water. Over 60% of vented Georgia crawlspaces exceed 19% wood moisture, risking rot fungus ($3,500–$12,000+).',
  },
  {
    title: 'Piedmont red-clay foundation & brick cracks',
    detail: 'Check stair-step mortar cracks, sticking doors, and downspouts dumping rainwater next to the foundation. Keep extensions running at least 6 feet away from the house.',
  },
  {
    title: 'Roof flashings, boots & chimney crowns',
    detail: 'Over 80% of Georgia roof leaks start at cracked rubber pipe boots, valleys, or chimney flashings rather than missing shingles. Fresh ceiling paint patches deserve a closer look.',
  },
  {
    title: 'Federal Pacific, Zinsco & aluminum wiring',
    detail: 'Older breaker panels can fail to trip during overloads, and 1965–1973 branch wiring may overheat at outlets. Insurers often flag these before closing ($1,800–$3,800+).',
  },
  {
    title: 'Grey polybutylene (PB2110) supply pipes',
    detail: 'Common in 1978–1995 Metro Atlanta homes, grey plastic supply lines break down inside from treated water and can trigger full repipes ($4,500–$12,000+).',
  },
  {
    title: 'Pre-drywall framing, fireblocking & attic baffles',
    detail: 'Before drywall hides the walls, check over-notched joists, missing hurricane ties, unsealed plumbing penetrations, and crushed attic ventilation baffles (Phase 1 From $275).',
  },
  {
    title: 'HVAC drain pans, float switches & temperature split',
    detail: 'Test cooling and heating temperature drops (delta-T), rusted attic drain pans, and safety float switches before Georgia summer humidity backs condensate into ceilings.',
  },
  {
    title: '11-month builder warranty settlement & grading',
    detail: 'After one full year of Georgia storms and soil cycles, inspect drywall pops, exterior caulking gaps, driveway cracks, roof flashing, and grading before the builder clock expires (From $345).',
  },
  {
    title: 'Unincorporated DeKalb low-flow plumbing check',
    detail: 'Pre-1993 homes in unincorporated DeKalb County need a signed Water Conservation Certificate covering 4 fixture classes before water turns on ($75 bundled / $125 standalone).',
  },
  {
    title: 'Use thermal imaging + 4K aerial views on day one',
    detail: 'Both come included at no extra charge on every full Foresight inspection with two certified inspectors and a same-day digital report so your due diligence clock stays protected.',
  },
];

function readUtmCampaign() {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const out = {};
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
    const val = params.get(key);
    if (val) out[key] = val.slice(0, 80);
  }
  return Object.keys(out).length ? out : null;
}

export default function ChecklistMagnetClient() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [stage, setStage] = useState(STAGES[0]);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);

  const validateField = (field, value) => {
    const trimmed = String(value || '').trim();
    if (field === 'name') {
      if (!trimmed) return 'Enter your first name (or full name).';
      if (trimmed.length < 2) return 'Name needs at least 2 characters.';
      return '';
    }
    if (field === 'email') {
      if (!trimmed) return 'Enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
        return 'Enter a valid email address (for example, name@example.com).';
      }
      return '';
    }
    return '';
  };

  const handleBlur = (field, value) => {
    if (!value) return;
    const msg = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const nameErr = validateField('name', name);
    const emailErr = validateField('email', email);
    const nextErrors = { name: nameErr, email: emailErr };
    setErrors(nextErrors);

    if (nameErr) {
      nameRef.current?.focus();
      return;
    }
    if (emailErr) {
      emailRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const campaign = readUtmCampaign();
      const res = await fetch('/api/lead-capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          serviceType: stage,
          source: 'Social Red-Flag Checklist Magnet',
          message: `Requested free Atlanta Homebuyer & 11-Month Warranty Red-Flag Checklist (${stage})`,
          honeypot,
          ...(campaign ? { campaign } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) {
        setServerError(data.message || 'Could not save your request right now. Please try again.');
        return;
      }
      setUnlocked(true);
    } catch {
      setServerError('Network hiccup. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fhi-magnet-card">
      <span className="fhi-magnet-kicker">Free Printable Guide · No Spam</span>
      <h2 id="free-checklist-heading" className="fhi-magnet-title">
        Free 10-Point Atlanta Homebuyer &amp; 11-Month Warranty Red-Flag Checklist
      </h2>
      <p className="fhi-magnet-lead">
        Not ready to book an inspection today? Save our plain-English walkthrough sheet so you know what to check at showings, pre-drywall framing, and Month 11 before your builder warranty expires.
      </p>

      {!unlocked ? (
        <form
          className="fhi-magnet-form"
          method="POST"
          action="/api/lead-capture"
          aria-labelledby="free-checklist-heading"
          noValidate
          onSubmit={handleSubmit}
        >
          <div className="fhi-magnet-honeypot" aria-hidden="true">
            <label htmlFor="fhi-checklist-website">Leave this blank</label>
            <input
              id="fhi-checklist-website"
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="fhi-magnet-row">
            <div className="fhi-magnet-field">
              <label htmlFor="fhi-checklist-name" className="fhi-magnet-label">
                Your Name <span aria-hidden="true">*</span>
              </label>
              <input
                ref={nameRef}
                id="fhi-checklist-name"
                name="name"
                type="text"
                autoComplete="name"
                enterKeyHint="next"
                required
                value={name}
                aria-invalid={errors.name ? 'true' : undefined}
                aria-describedby={errors.name ? 'fhi-checklist-name-err' : undefined}
                onBlur={(e) => handleBlur('name', e.target.value)}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                }}
                className="fhi-magnet-input"
              />
              {errors.name && (
                <p id="fhi-checklist-name-err" className="fhi-magnet-error" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="fhi-magnet-field">
              <label htmlFor="fhi-checklist-email" className="fhi-magnet-label">
                Email Address <span aria-hidden="true">*</span>
              </label>
              <span id="fhi-checklist-email-hint" className="fhi-magnet-hint">
                Used only to unlock your checklist and occasional Atlanta inspection reminders.
              </span>
              <input
                ref={emailRef}
                id="fhi-checklist-email"
                name="email"
                type="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="done"
                required
                value={email}
                aria-invalid={errors.email ? 'true' : undefined}
                aria-describedby={errors.email ? 'fhi-checklist-email-hint fhi-checklist-email-err' : 'fhi-checklist-email-hint'}
                onBlur={(e) => handleBlur('email', e.target.value)}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                className="fhi-magnet-input"
              />
              {errors.email && (
                <p id="fhi-checklist-email-err" className="fhi-magnet-error" role="alert">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <fieldset className="fhi-magnet-fieldset">
            <legend className="fhi-magnet-legend">Which stage fits you best?</legend>
            <div className="fhi-magnet-radios">
              {STAGES.map((option) => (
                <label key={option} className="fhi-magnet-radio-label">
                  <input
                    type="radio"
                    name="serviceType"
                    value={option}
                    checked={stage === option}
                    onChange={() => setStage(option)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="fhi-magnet-actions">
            <button type="submit" className="fhi-magnet-submit" disabled={submitting}>
              {submitting ? 'Unlocking Checklist...' : 'Unlock Free Checklist'}
            </button>
            <p className="fhi-magnet-note">
              Unsubscribe anytime with one reply. Your info is never sold.
            </p>
          </div>

          {serverError && (
            <div className="fhi-magnet-status fhi-magnet-status--error" role="status" aria-live="polite">
              {serverError}
            </div>
          )}
        </form>
      ) : (
        <div className="fhi-checklist-unlocked">
          <div className="fhi-magnet-status fhi-magnet-status--ok" role="status" aria-live="polite">
            Unlocked for {email}. Print or save this page as a PDF so you have it at your next walkthrough.
          </div>

          <ol className="fhi-checklist-list">
            {CHECKLIST_ITEMS.map((item, idx) => (
              <li key={item.title} className="fhi-checklist-item">
                <span className="fhi-checklist-num" aria-hidden="true">{idx + 1}</span>
                <div>
                  <strong>{item.title}:</strong> {item.detail}
                </div>
              </li>
            ))}
          </ol>

          <div className="fhi-magnet-actions">
            <button
              type="button"
              className="fhi-magnet-print-btn"
              onClick={() => window.print()}
            >
              Print / Save PDF
            </button>
            <Link href="/quote" className="btn btn-gold">
              Check Exact Quote (From $345) &rarr;
            </Link>
            <p className="fhi-magnet-note">
              Hindsight is expensive... call Foresight! (678) 480-2110
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
