/**
 * County-records outreach email templates (Foresight Home Inspections).
 * buildCountyOutreachEmail(item) -> { subject, text, html } for the 6 queue segments.
 * Voice: plain-spoken neighbor, lead with the recipient's property, no hype, no em-dashes, no asterisks.
 */

const IMG = 'https://www.fhinspectionsatl.com/images';
const PHONE = '(678) 480-2110';
const QUOTE = `Call ${PHONE} for Quote`;
export const FOOTER = `Serving Metro Atlanta | ${PHONE} | https://www.fhinspectionsatl.com | Reply stop anytime to opt out.`;
export const GREC_LINE = 'Verified Licensed Georgia Realtors only (active GREC License # required)';

const PROTECTION = 'Every inspection carries $35,000 in combined protection: a $10,000 Elite Master Warranty with a $0 deductible, plus a $25,000 InterNACHI Honor Guarantee.';
const TEAM = 'Two Certified Master Inspectors work the property in parallel. A 4K drone checks the roof, a calibrated infrared thermal camera scans for hidden moisture, and you get the same-day interactive digital report.';

export const SEGMENT_KEYS = [
  'res_unincorporated_dekalb_lowflow',
  'res_dekalb_homeowner_projects',
  'res_cherokee_and_metro_homes',
  'res_county_realtor_lender_partner',
  'mf_multifamily_backfill',
  'comm_pca_backfill'
];

const clean = (v) => String(v ?? '').replace(/\*/g, '').replace(/\u2014/g, ', ').replace(/\s+/g, ' ').trim();
const FIELD_BANNED_RE = /(?:^|[^a-z])(delve|tapestry|testament|pivotal|seamless|robust|leverage|unlock|unleash|elevate|empower|game-changer|premier|best|elite|unmatched|world-class|unrivaled|second-to-none|white-glove|catch every issue|worry-free|100% guaranteed|flir|homegauge|gar form f404|f201|rsmeans)(?:[^a-z]|$)|1816 South Deshon Road/i;
const safeField = (v) => { const s = clean(v); return FIELD_BANNED_RE.test(s) ? '' : s; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function context(item) {
  const first = safeField(item.first_name || String(item.full_name || '').split(' ')[0]) || 'there';
  const address = safeField(item.address);
  const city = safeField(item.city);
  return {
    first,
    address,
    city,
    where: address ? (city ? `${address} in ${city}` : address) : (city || 'Metro Atlanta'),
    permit: safeField(item.permit_type || item.work_type),
    company: safeField(item.company),
    units: clean(item.units),
    reac: clean(item.reac_score),
    business: safeField(item.business_type),
    isRealtor: item.is_realtor === true
  };
}

function discountPara(c) {
  return c.isRealtor
    ? `Realtors get a -$25 courtesy discount on any inspection for their clients. ${GREC_LINE}.`
    : null;
}

const SEGMENTS = {
  res_unincorporated_dekalb_lowflow(c) {
    return {
      subject: c.address ? `${c.address}: DeKalb Low-Flow Certificate and inspection` : `Your ${c.city || 'DeKalb'} listing and the Low-Flow Certificate`,
      paras: [
        `Your listing at ${c.where} may fall under DeKalb County's Low-Flow Plumbing Certificate rule if the house was built before 1993.`,
        `That certificate is one more item between a signed contract and a closing, and it is easy to miss until the buyer's attorney asks for it.`,
        `Low-Flow Plumbing Certificate pricing: ${QUOTE}. A full home inspection starts From $345 for houses and townhomes, or From $295 for condos.`,
        `I carry an active SUPRA eKEY, so access is simple once the showing agent confirms.`,
        TEAM,
        PROTECTION,
        discountPara(c)
      ]
    };
  },
  res_dekalb_homeowner_projects(c) {
    const what = c.permit ? `${c.permit.toLowerCase()} permit` : 'home project permit';
    return {
      subject: c.address ? `Your ${what} at ${c.address}` : `Your ${c.city || 'DeKalb'} ${what}`,
      paras: [
        `I found the ${what} for ${c.where} in DeKalb County's public records.`,
        `Projects like that can open up wiring, plumbing, or roof questions nobody planned for. A second look before the work gets covered up costs far less than a surprise later.`,
        `A full home inspection starts From $345 for houses and townhomes, or From $295 for condos. A pre-listing seller inspection is the same From $345.`,
        TEAM,
        PROTECTION
      ]
    };
  }
};

Object.assign(SEGMENTS, {
  res_cherokee_and_metro_homes(c) {
    return {
      subject: c.address ? `${c.address}: inspection slot before the buyer asks` : `Inspection help for your ${c.city || 'Metro Atlanta'} listings`,
      paras: [
        `Your listing at ${c.where} is the kind of house a buyer's inspector will go through room by room.`,
        `Getting ahead of that visit tends to keep a contract calm. A pre-listing seller inspection shows you what the buyer will find, while there is still time to fix it or price around it.`,
        `Homes and townhomes start From $345, condos From $295, and the 11-month warranty inspection is From $345.`,
        `I carry an active SUPRA eKEY, so scheduling does not slow your showings.`,
        TEAM,
        PROTECTION,
        discountPara(c)
      ]
    };
  },
  res_county_realtor_lender_partner(c) {
    const who = c.company ? `Your clients at ${c.company}` : `Your clients in ${c.city || 'Metro Atlanta'}`;
    return {
      subject: c.city ? `When a ${c.city} inspection turns up repairs` : 'When an inspection turns up repairs',
      paras: [
        `${who} lean on you the moment an inspection report comes back with surprises.`,
        `The Digital Repair Request Builder turns each finding into a repair request, ready for the Georgia Repair Amendment to the Purchase Agreement, with regional contractor cost data beside every item.`,
        `Homes and townhomes start From $345, condos From $295, Phase 1 Pre-Drywall From $275, and Final New Construction From $345.`,
        `Active SUPRA eKEY access means we can start as soon as the listing side confirms.`,
        TEAM,
        PROTECTION,
        discountPara(c)
      ]
    };
  },
  mf_multifamily_backfill(c) {
    const size = c.units ? `${c.units}-unit property` : 'multifamily property';
    const score = c.reac ? ` Its latest public REAC score was ${c.reac}.` : '';
    return {
      subject: c.address ? `${c.address}: multifamily condition review` : `Condition review for your ${c.city || 'Metro Atlanta'} ${size}`,
      paras: [
        `Your ${size} at ${c.where} shows up in public housing inspection records.${score}`,
        `Owners and lenders often want a clear read on roofs, plumbing, and electrical before a refinance, a sale, or a capital plan.`,
        `Multifamily inspections are scoped to the property. ${QUOTE}.`,
        TEAM,
        PROTECTION
      ]
    };
  },
  comm_pca_backfill(c) {
    const kind = c.business ? c.business.toLowerCase() : 'commercial';
    return {
      subject: c.address ? `${c.address}: property condition assessment` : `Property condition assessment in ${c.city || 'Metro Atlanta'}`,
      paras: [
        `Your ${kind} property at ${c.where} may be coming up on a lender, buyer, or insurer asking for a property condition assessment.`,
        `A clear written baseline on the roof, structure, and building systems makes those conversations shorter.`,
        `Commercial assessments are scoped to the building. ${QUOTE}.`,
        TEAM,
        PROTECTION
      ]
    };
  }
});

const FONT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";

function headerHtml() {
  const badge = 'border:0;vertical-align:middle;';
  return `<div style="background-color:#ffffff;border-bottom:3px solid #d4af37;padding:14px 22px;">`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>`
    + `<td valign="middle" style="padding-right:12px;"><img src="${IMG}/Logopng.png" alt="Foresight Home Inspections" height="78" style="display:block;height:78px;width:auto;filter:none;background:#FFFFFF;border:0;" /></td>`
    + `<td valign="middle" align="right" style="white-space:nowrap;">`
    + `<img src="${IMG}/cmi_logo.png" alt="Certified Master Inspector" width="78" height="78" style="display:inline-block;width:78px;height:78px;${badge}margin-right:8px;" />`
    + `<img src="${IMG}/cpi_logo.png" alt="InterNACHI Certified Professional Inspector" width="78" height="78" style="display:inline-block;width:78px;height:78px;${badge}" />`
    + `</td></tr></table></div>`;
}

function renderHtml(first, paras) {
  const p = (t) => `<p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#1e293b;">${esc(t)}</p>`;
  return `<div style="${FONT}max-width:600px;margin:0;background-color:#ffffff;border:1px solid #cbd5e1;">`
    + headerHtml()
    + `<div style="padding:24px 24px 18px 24px;">${p(`Hi ${first},`)}${paras.map(p).join('')}`
    + `${p('Reply here or call or text me at (678) 480-2110 and I will get you on the schedule.')}`
    + `<div style="border-top:1px solid #e2e8f0;padding-top:14px;margin-top:6px;">`
    + `<div style="font-size:15px;font-weight:700;color:#0f172a;">Christopher Boykin, Certified Master Inspector</div>`
    + `<div style="font-size:13px;color:#475569;margin-top:2px;">Foresight Home Inspections</div>`
    + `<div style="font-size:11px;color:#64748b;margin-top:8px;">${esc(FOOTER)}</div>`
    + `</div></div></div>`;
}

export function buildCountyOutreachEmail(item = {}) {
  const build = SEGMENTS[item.segment];
  if (!build) throw new Error(`Unknown county outreach segment: ${item.segment}`);
  const c = context(item);
  const { subject, paras: raw } = build(c);
  const paras = raw.filter(Boolean);
  const text = [
    `Hi ${c.first},`,
    '',
    ...paras.flatMap((t) => [t, '']),
    'Reply here or call or text me at (678) 480-2110 and I will get you on the schedule.',
    '',
    'Christopher Boykin, Certified Master Inspector',
    'Foresight Home Inspections',
    FOOTER
  ].join('\n');
  return { subject, text, html: renderHtml(c.first, paras) };
}
