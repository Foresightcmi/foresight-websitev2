import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

function toWinAnsi(str) {
  return String(str || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/\u00AE/g, '(R)')
    .replace(/\u2122/g, '(TM)')
    .replace(/[^\x20-\x7E\r\n]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wrapText(text, font, size, maxWidth) {
  const clean = toWinAnsi(text);
  if (!clean) return [];
  const words = clean.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

const fmt = (n) => `$${Math.round(Number(n) || 0).toLocaleString('en-US')}`;

export async function generateRepairCostPdf({ propertyInfo = {}, defects = [], calc = {} }) {
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const PAGE_W = 612;
  const PAGE_H = 792;
  const MARGIN = 44;
  const CONTENT_W = PAGE_W - MARGIN * 2;

  const NAVY = rgb(0.06, 0.09, 0.16);
  const GOLD = rgb(0.83, 0.69, 0.22);
  const SLATE = rgb(0.28, 0.33, 0.41);
  const DARK = rgb(0.1, 0.12, 0.16);
  const LIGHT_BG = rgb(0.96, 0.97, 0.98);
  const BORDER = rgb(0.85, 0.87, 0.91);
  const WHITE = rgb(1, 1, 1);

  let page = pdfDoc.addPage([PAGE_W, PAGE_H]);
  let y = PAGE_H;

  const drawFooter = (p, pageNum) => {
    p.drawLine({
      start: { x: MARGIN, y: 36 },
      end: { x: PAGE_W - MARGIN, y: 36 },
      thickness: 0.75,
      color: BORDER,
    });
    p.drawText('Foresight Home Inspections, LLC | Certified Master Inspector (#MICB-1082) | (678) 480-2110 | fhinspectionsatl.com', {
      x: MARGIN,
      y: 22,
      size: 7.5,
      font: fontRegular,
      color: SLATE,
    });
    const pgLabel = `Page ${pageNum}`;
    p.drawText(pgLabel, {
      x: PAGE_W - MARGIN - fontRegular.widthOfTextAtSize(pgLabel, 7.5),
      y: 22,
      size: 7.5,
      font: fontBold,
      color: SLATE,
    });
  };

  let pageNumber = 1;
  const ensureSpace = (needed) => {
    if (y - needed < 56) {
      drawFooter(page, pageNumber);
      page = pdfDoc.addPage([PAGE_W, PAGE_H]);
      pageNumber += 1;
      y = PAGE_H - MARGIN;
    }
  };

  // Top Navy Header Banner
  page.drawRectangle({ x: 0, y: PAGE_H - 86, width: PAGE_W, height: 86, color: NAVY });
  page.drawRectangle({ x: 0, y: PAGE_H - 90, width: PAGE_W, height: 4, color: GOLD });

  page.drawText('FORESIGHT HOME INSPECTIONS, LLC', {
    x: MARGIN,
    y: PAGE_H - 34,
    size: 16,
    font: fontBold,
    color: WHITE,
  });
  page.drawText('METRO ATLANTA DUE DILIGENCE REPAIR COST EXHIBIT & AMENDMENT SUMMARY', {
    x: MARGIN,
    y: PAGE_H - 52,
    size: 9,
    font: fontBold,
    color: GOLD,
  });
  page.drawText('Certified Master Inspector (#MICB-1082)  |  (678) 480-2110  |  www.fhinspectionsatl.com', {
    x: MARGIN,
    y: PAGE_H - 68,
    size: 8.5,
    font: fontRegular,
    color: rgb(0.8, 0.84, 0.9),
  });

  y = PAGE_H - 112;

  // Property & Summary Box
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  page.drawRectangle({ x: MARGIN, y: y - 76, width: CONTENT_W, height: 76, color: LIGHT_BG, borderColor: BORDER, borderWidth: 1 });

  page.drawText('PROPERTY & TRANSACTION DETAILS', { x: MARGIN + 12, y: y - 16, size: 8.5, font: fontBold, color: NAVY });
  page.drawText(`Property: ${toWinAnsi(propertyInfo.address || 'Property on File')}`, { x: MARGIN + 12, y: y - 32, size: 9.5, font: fontBold, color: DARK });
  page.drawText(`Buyer: ${toWinAnsi(propertyInfo.buyerName || 'Valued Buyer')}   |   Date: ${dateStr}`, { x: MARGIN + 12, y: y - 47, size: 8.5, font: fontRegular, color: SLATE });
  page.drawText(
    `Purchase Price: ${fmt(propertyInfo.purchasePrice || 0)}   |   Loan: ${String(propertyInfo.loanType || 'conventional').toUpperCase()} (${propertyInfo.downPaymentPercent || 10}% Down)`,
    { x: MARGIN + 12, y: y - 62, size: 8.5, font: fontRegular, color: SLATE }
  );

  y -= 92;

  // 3 KPI Summary Cards
  const cardW = (CONTENT_W - 16) / 3;
  const kpis = [
    { label: 'ESTIMATED REPAIR RANGE', val: `${fmt(calc.totalLow)} - ${fmt(calc.totalHigh)}`, sub: `Median: ${fmt(calc.totalMedian)}` },
    { label: 'RECOMMENDED CREDIT ASK', val: fmt(calc.recommendedCredit), sub: `${calc.totalDefectsCount || defects.length} Active Defect Items` },
    { label: 'MAX LENDER CAP', val: fmt(calc.maxLenderConcession), sub: calc.excessPriceReduction > 0 ? `+ ${fmt(calc.excessPriceReduction)} Price Cut` : 'Within Lender Limit' },
  ];

  kpis.forEach((k, i) => {
    const cx = MARGIN + i * (cardW + 8);
    page.drawRectangle({ x: cx, y: y - 58, width: cardW, height: 58, color: WHITE, borderColor: GOLD, borderWidth: 1 });
    page.drawText(k.label, { x: cx + 10, y: y - 15, size: 7, font: fontBold, color: SLATE });
    page.drawText(k.val, { x: cx + 10, y: y - 34, size: 13, font: fontBold, color: NAVY });
    page.drawText(toWinAnsi(k.sub), { x: cx + 10, y: y - 49, size: 7.5, font: fontRegular, color: SLATE });
  });

  y -= 78;

  // Itemized Defects Section Header
  page.drawText('ITEMIZED METRO ATLANTA TRADE REPAIR COST SCHEDULE', { x: MARGIN, y, size: 10.5, font: fontBold, color: NAVY });
  y -= 6;
  page.drawLine({ start: { x: MARGIN, y }, end: { x: PAGE_W - MARGIN, y }, thickness: 1.5, color: GOLD });
  y -= 14;

  const activeDefects = defects.filter((d) => d.included !== false);
  activeDefects.forEach((d, idx) => {
    const justLines = wrapText(d.justification || '', fontRegular, 8, CONTENT_W - 24);
    const blockH = 44 + justLines.length * 10.5;
    ensureSpace(blockH + 8);

    page.drawRectangle({ x: MARGIN, y: y - blockH, width: CONTENT_W, height: blockH, color: idx % 2 === 0 ? LIGHT_BG : WHITE, borderColor: BORDER, borderWidth: 0.6 });

    const headerTxt = `${idx + 1}. [${String(d.category || 'GENERAL').toUpperCase()}] ${toWinAnsi(d.title)}`;
    page.drawText(headerTxt.slice(0, 82), { x: MARGIN + 10, y: y - 14, size: 9, font: fontBold, color: NAVY });

    const priceTxt = `${fmt(d.costLow)} - ${fmt(d.costHigh)} (Med: ${fmt(d.costMedian)})`;
    const priceW = fontBold.widthOfTextAtSize(priceTxt, 8.5);
    page.drawText(priceTxt, { x: PAGE_W - MARGIN - 10 - priceW, y: y - 14, size: 8.5, font: fontBold, color: NAVY });

    const metaTxt = `Severity: ${toWinAnsi(d.severity)}  |  Trade: ${toWinAnsi(d.tradeType)}  |  Ref: ${toWinAnsi(d.codeRef)}  |  ${d.laborHours || 0}h @ $${d.laborRate || 0}/hr + $${d.materialCost || 0} mat`;
    page.drawText(metaTxt.slice(0, 112), { x: MARGIN + 10, y: y - 27, size: 7.5, font: fontRegular, color: SLATE });

    let jy = y - 40;
    for (const line of justLines) {
      page.drawText(line, { x: MARGIN + 10, y: jy, size: 8, font: fontRegular, color: DARK });
      jy -= 10.5;
    }

    y -= blockH + 6;
  });

  // Sample Georgia Repair Amendment Stipulation
  ensureSpace(120);
  y -= 8;
  page.drawText('SAMPLE GEORGIA REPAIR AMENDMENT SPECIAL STIPULATION', { x: MARGIN, y, size: 10, font: fontBold, color: NAVY });
  y -= 6;
  page.drawLine({ start: { x: MARGIN, y }, end: { x: PAGE_W - MARGIN, y }, thickness: 1.5, color: GOLD });
  y -= 14;

  const stipLines = wrapText(calc.garF404Stipulation || '', fontRegular, 8.5, CONTENT_W - 20);
  const stipH = Math.max(36, stipLines.length * 12 + 16);
  ensureSpace(stipH + 10);
  page.drawRectangle({ x: MARGIN, y: y - stipH, width: CONTENT_W, height: stipH, color: LIGHT_BG, borderColor: BORDER, borderWidth: 0.75 });
  let sy = y - 14;
  for (const line of stipLines) {
    page.drawText(line, { x: MARGIN + 10, y: sy, size: 8.5, font: fontRegular, color: DARK });
    sy -= 12;
  }
  y -= stipH + 14;

  // Disclaimer
  const discText =
    'LEGAL & SCOPE DISCLAIMER: Foresight Home Inspections, LLC is an independent home inspection firm and NOT a licensed general contractor (O.C.G.A. 43-41), law firm (O.C.G.A. 15-19-51), or real estate brokerage. This informational worksheet is based solely on third-party report findings supplied by the customer; Foresight has not physically inspected this property unless separately contracted and assumes no liability for concealed, unreported, or misstated conditions in outside reports. Cost ranges reflect non-binding Metro Atlanta trade averages for planning only. Sample amendment wording is not legal advice and must be reviewed and prepared by your licensed Georgia real estate broker or closing attorney. Obtain binding written bids from licensed Georgia contractors prior to closing.';
  const discLines = wrapText(discText, fontRegular, 7.5, CONTENT_W);
  ensureSpace(discLines.length * 10 + 16);
  for (const line of discLines) {
    page.drawText(line, { x: MARGIN, y, size: 7.5, font: fontRegular, color: SLATE });
    y -= 10;
  }

  drawFooter(page, pageNumber);
  return pdfDoc.save();
}
