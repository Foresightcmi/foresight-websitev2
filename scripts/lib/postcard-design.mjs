/**
 * 4x6 postcard creative for the Foresight 11-month warranty mailer (Lob print-and-mail).
 *
 * Lob 4x6 spec (help.lob.com postcard template): artboard 6.25in x 4.25in including
 * 0.125in bleed, trim 6in x 4in, keep text inside the safe area (we use a 0.3in inset).
 * Back side ink-free address block: 3.2835in wide x 2.375in high, 0.275in from the
 * right edge and 0.25in from the bottom edge (measured on the 6.25 x 4.25 artboard).
 * Lob prints the recipient, return address, postage and IMb inside that block.
 *
 * Merge variables (Lob Handlebars syntax): {{first_name}}, {{subdivision}}, {{deadline_month}},
 * {{short_url}}. The QR code itself is stamped by Lob's qr_code parameter (see POSTCARD_QR).
 */

export const POSTCARD_SIZE = '4x6';
export const ARTBOARD = { widthIn: 6.25, heightIn: 4.25, bleedIn: 0.125 };
export const INK_FREE_ZONE = { widthIn: 3.2835, heightIn: 2.375, rightIn: 0.275, bottomIn: 0.25 };
export const LOGO_URL = 'https://www.fhinspectionsatl.com/images/Logopng.png';
export const PHONE_DISPLAY = '(678) 480-2110';

// Lob qr_code placement on the back: top-right corner, above the ink-free block.
// Ink-free block starts at 4.25 - 0.25 - 2.375 = 1.625in from the top, so the QR
// (0.3in + 1.0in = 1.3in bottom edge) plus its caption stays clear of it.
export const POSTCARD_QR = { position: 'relative', top: 0.3, right: 0.35, width: 1, pages: 'back' };

// Visible copy, kept in one place so the voice audit can read it.
export const POSTCARD_COPY = {
  frontKicker: 'For {{first_name}} in {{subdivision}}',
  frontHeadline: 'Your one-year builder warranty ends around {{deadline_month}}.',
  frontBody:
    'Problems you report before then are usually still the builder\'s to fix. We can walk the house first and hand you a written list to send them.',
  frontFooter: 'Foresight Home Inspections, Lithonia GA',
  backHeadline: '11-Month Builder Warranty Inspection From $345',
  backSubhead: 'Two Certified Master Inspectors',
  backQrCaption: 'Scan to book',
  backListLabel: 'What we look for at 11 months',
  backLines: [
    'Settling cracks in drywall, tile, and the slab.',
    'Roof, gutter, and grading spots that let water in.',
    'Attic, HVAC, and plumbing items the builder missed.'
  ],
  backDisclaimer: 'Independent inspector. Not affiliated with your builder.'
};

const NAVY = '#13294b';
const ACCENT = '#c8102e';

const BASE_CSS = `
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:6.25in;height:4.25in}
body{position:relative;overflow:hidden;font-family:Arial,Helvetica,sans-serif;-webkit-print-color-adjust:exact}
`;

export function buildFrontHtml() {
  const c = POSTCARD_COPY;
  return `<html><head><meta charset="UTF-8"><style>${BASE_CSS}
#bg{position:absolute;left:0;top:0;width:6.25in;height:4.25in;background:${NAVY}}
#logo{position:absolute;left:0.3in;top:0.3in;background:#fff;border-radius:0.08in;padding:0.06in 0.12in}
#logo img{height:0.5in;display:block}
#copy{position:absolute;left:0.3in;top:1.2in;width:5.4in;color:#fff}
.kicker{font-size:12pt;color:#f3d27a;font-weight:bold;margin-bottom:0.08in}
h1{font-size:23pt;line-height:1.15;font-weight:bold;margin-bottom:0.14in}
.body{font-size:12pt;line-height:1.35;color:#e6ebf3}
#foot{position:absolute;left:0.3in;bottom:0.3in;width:5.65in;color:#fff;font-size:11pt;border-top:1px solid #4a6390;padding-top:0.08in}
#foot b{float:right;font-size:13pt}
</style></head><body>
<div id="bg"></div>
<div id="logo"><img src="${LOGO_URL}" alt="Foresight Home Inspections"></div>
<div id="copy"><div class="kicker">${c.frontKicker}</div><h1>${c.frontHeadline}</h1><div class="body">${c.frontBody}</div></div>
<div id="foot">${c.frontFooter}<b>${PHONE_DISPLAY}</b></div>
</body></html>`;
}

export function buildBackHtml({ qrPlaceholder = false } = {}) {
  const c = POSTCARD_COPY;
  const z = INK_FREE_ZONE;
  const qrLeftEdge = ARTBOARD.widthIn - POSTCARD_QR.right - POSTCARD_QR.width;
  const placeholder = qrPlaceholder
    ? `<div id="qrph" style="position:absolute;top:${POSTCARD_QR.top}in;left:${qrLeftEdge}in;width:${POSTCARD_QR.width}in;height:${POSTCARD_QR.width}in;border:2px dashed #999;font-size:9pt;color:#999;text-align:center;padding-top:0.4in">QR</div>`
    : '';
  const zoneGuide = qrPlaceholder
    ? `<div style="position:absolute;right:${z.rightIn}in;bottom:${z.bottomIn}in;width:${z.widthIn}in;height:${z.heightIn}in;border:1px dashed #e0a0a0;color:#e0a0a0;font-size:8pt;padding:0.1in">Lob address block (ink-free)</div>`
    : '';
  return `<html><head><meta charset="UTF-8"><style>${BASE_CSS}
#bg{position:absolute;left:0;top:0;width:6.25in;height:4.25in;background:#fff}
#bar{position:absolute;left:0;top:0;width:0.16in;height:4.25in;background:${ACCENT}}
#top{position:absolute;left:0.35in;top:0.3in;width:${(qrLeftEdge - 0.5).toFixed(2)}in;color:${NAVY}}
h2{font-size:18pt;line-height:1.15;font-weight:bold}
.sub{font-size:12pt;margin-top:0.08in;color:#333}
#qrcap{position:absolute;top:${(POSTCARD_QR.top + POSTCARD_QR.width + 0.04).toFixed(2)}in;left:${qrLeftEdge}in;width:${POSTCARD_QR.width}in;text-align:center;font-size:8pt;color:#333}
#col{position:absolute;left:0.35in;top:1.62in;width:2.2in;color:#222}
.label{font-size:9.5pt;font-weight:bold;color:${NAVY};margin-bottom:0.05in}
ul{list-style:none}
li{font-size:9pt;line-height:1.25;margin-bottom:0.05in;padding-left:0.12in;position:relative}
li:before{content:"";position:absolute;left:0;top:0.05in;width:0.05in;height:0.05in;background:${ACCENT}}
.phone{font-size:15pt;font-weight:bold;color:${NAVY};margin-top:0.08in}
.url{font-size:9pt;color:#333}
.disc{font-size:7pt;color:#555;margin-top:0.08in;line-height:1.2}
</style></head><body>
<div id="bg"></div><div id="bar"></div>
<div id="top"><h2>${c.backHeadline}</h2><div class="sub">${c.backSubhead}</div></div>
${placeholder}<div id="qrcap">${c.backQrCaption}</div>
<div id="col"><div class="label">${c.backListLabel}</div><ul>${c.backLines.map((l) => `<li>${l}</li>`).join('')}</ul>
<div class="phone">${PHONE_DISPLAY}</div><div class="url">{{short_url}}</div><div class="disc">${c.backDisclaimer}</div></div>
${zoneGuide}
</body></html>`;
}

/** Plain-text list of every visible sentence on the card (for the voice audit). */
export function visibleCopyText() {
  const c = POSTCARD_COPY;
  return [
    c.frontKicker, c.frontHeadline, c.frontBody, c.frontFooter,
    c.backHeadline, c.backSubhead, c.backQrCaption, c.backListLabel,
    ...c.backLines, c.backDisclaimer
  ].join('\n');
}

/** Local Handlebars-style fill used for dry-run previews (Lob does this server-side). */
export function fillMergeVariables(html, vars = {}) {
  return String(html).replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (_, k) => escapeHtml(vars[k] ?? ''));
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}
