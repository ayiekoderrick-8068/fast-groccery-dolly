import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { EMAIL, formatPhone } from "../lib/content";

// Invoice / receipt PDF for a bulk order. Presentation only: every amount
// comes from the already-computed order totals and line totals - nothing is
// recalculated here except the final grand total (subtotal - discount +
// delivery), which is the same arithmetic the document displays.

// Brand colours, taken from the site's :root tokens in index.css.
const INK = [23, 63, 51];       // --ink    #173F33
const ACCENT = [23, 128, 94];   // --accent #17805E
const TEXT2 = [85, 112, 95];    // --text2  #55705F
const MUTED = [110, 133, 121];  // --muted  #6E8579
const CREAM = [248, 244, 236];  // --bg     #F8F4EC
const RULE = [221, 228, 223];   // --frame, flattened on white

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 18;
const FOOTER_H = 26;            // space reserved at the bottom of every page
const CONTENT_R = PAGE_W - MARGIN;
const LOGO_RATIO = 104 / 100;   // viewBox of logo.svg - keeps the logo undistorted

export function money(n) {
  return "KES " + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatDocNumber(type, seq) {
  return `FF-${type === "receipt" ? "RCP" : "INV"}-${String(seq).padStart(4, "0")}`;
}

// Sequential numbers per document type, kept in this browser. peek() is for
// previews and doesn't consume a number; commit() is called on download.
const counterKey = (type) => `ff-doc-seq-${type}`;
export function peekDocNumber(type) {
  let last = 0;
  try { last = Number(localStorage.getItem(counterKey(type))) || 0; } catch { /* storage unavailable */ }
  return formatDocNumber(type, last + 1);
}
export function commitDocNumber(type) {
  let last = 0;
  try {
    last = Number(localStorage.getItem(counterKey(type))) || 0;
    localStorage.setItem(counterKey(type), String(last + 1));
  } catch { /* storage unavailable */ }
  return formatDocNumber(type, last + 1);
}

let logoCache;
function loadLogoPng() {
  if (!logoCache) {
    logoCache = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = 520; c.height = Math.round(520 / LOGO_RATIO);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/png"));
      };
      img.onerror = () => resolve(null); // document still renders without the mark
      img.src = "/logo.svg";
    });
  }
  return logoCache;
}

function qtyText(item) {
  const q = Number(item.quantity);
  const n = Number.isInteger(q) ? String(q) : q.toFixed(q < 1 ? 2 : 1).replace(/\.?0+$/, "");
  return `${n} ${item.unit}`;
}

function setText(doc, rgb) { doc.setTextColor(rgb[0], rgb[1], rgb[2]); }
function setLine(doc, rgb, w = 0.2) { doc.setDrawColor(rgb[0], rgb[1], rgb[2]); doc.setLineWidth(w); }

function drawHeader(doc, ctx) {
  const { type, number, date, logo, phone } = ctx;
  const top = 16;
  const logoH = 17, logoW = logoH * LOGO_RATIO;
  if (logo) doc.addImage(logo, "PNG", MARGIN, top, logoW, logoH);
  const tx = MARGIN + logoW + 4;

  doc.setFont("helvetica", "bold"); doc.setFontSize(15); setText(doc, INK);
  doc.text("FAST FROSTY", tx, top + 6.5);
  doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); setText(doc, ACCENT);
  doc.text("SUPPLIES  ·  Eldoret, Kenya", tx, top + 11);
  setText(doc, MUTED);
  doc.text([phone, EMAIL].filter(Boolean).join("   ·   "), tx, top + 15.5);

  doc.setFont("helvetica", "bold"); doc.setFontSize(26); setText(doc, INK);
  doc.text(type === "receipt" ? "RECEIPT" : "INVOICE", CONTENT_R, top + 8, { align: "right" });
  doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); setText(doc, TEXT2);
  doc.text(number, CONTENT_R, top + 14, { align: "right" });
  doc.text(date, CONTENT_R, top + 19, { align: "right" });

  setLine(doc, INK, 0.5);
  doc.line(MARGIN, top + 24, CONTENT_R, top + 24);
  return top + 24;
}

function drawFooter(doc, ctx, page, pages) {
  const y = PAGE_H - FOOTER_H + 8;
  setLine(doc, RULE, 0.3);
  doc.line(MARGIN, y, CONTENT_R, y);
  doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); setText(doc, INK);
  doc.text("Thank you for shopping with Fast Frosty.", MARGIN, y + 6);
  doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); setText(doc, MUTED);
  doc.text("Fresh groceries. Fast delivery.", MARGIN, y + 10.5);
  doc.text([ctx.phone, EMAIL].filter(Boolean).join("   ·   "), CONTENT_R, y + 6, { align: "right" });
  doc.text(`Page ${page} of ${pages}`, CONTENT_R, y + 10.5, { align: "right" });
}

function infoBlock(doc, ctx, y) {
  const { customer, type, number, date, paymentMethod, paymentStatus } = ctx;
  const midX = PAGE_W / 2 + 10;

  const label = (t, x, yy) => {
    doc.setFont("helvetica", "bold"); doc.setFontSize(8); setText(doc, ACCENT);
    doc.text(t.toUpperCase(), x, yy);
  };

  // Left: Bill To
  label("Bill to", MARGIN, y);
  const billName = (customer.needsInvoice && customer.invoiceBusinessName?.trim()) || customer.businessName?.trim() || customer.name;
  let ly = y + 6;
  doc.setFont("helvetica", "bold"); doc.setFontSize(11); setText(doc, INK);
  doc.text(doc.splitTextToSize(billName, midX - MARGIN - 8), MARGIN, ly);
  ly += 5.5 * doc.splitTextToSize(billName, midX - MARGIN - 8).length;
  doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); setText(doc, TEXT2);
  if (billName !== customer.name) { doc.text(customer.name, MARGIN, ly); ly += 5; }
  doc.text(customer.phone, MARGIN, ly); ly += 5;
  if (customer.needsInvoice && customer.kraPin?.trim()) { doc.text(`KRA PIN: ${customer.kraPin.trim()}`, MARGIN, ly); ly += 5; }
  if (customer.fulfilmentMode === "delivery" && customer.location?.trim()) {
    const loc = doc.splitTextToSize(`Delivery: ${customer.location.trim()}`, midX - MARGIN - 8);
    doc.text(loc, MARGIN, ly); ly += 5 * loc.length;
  }

  // Right: document details as label / value rows
  label("Details", midX, y);
  const rows = [
    [type === "receipt" ? "Receipt no." : "Invoice no.", number],
    ["Date", date],
    ["Payment method", paymentMethod],
    ["Payment status", paymentStatus],
  ];
  if (customer.poReference?.trim()) rows.push(["PO / Ref.", customer.poReference.trim()]);
  let ry = y + 6;
  for (const [k, v] of rows) {
    doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); setText(doc, MUTED);
    doc.text(k, midX, ry);
    doc.setFont("helvetica", "bold"); setText(doc, INK);
    doc.text(String(v), CONTENT_R, ry, { align: "right" });
    ry += 5.5;
  }
  return Math.max(ly, ry) + 4;
}

function drawTotals(doc, ctx, startY) {
  const { subtotal, discount, deliveryFee, grand, type, unpricedCount, paymentStatus } = ctx;
  const lines = [["Subtotal", money(subtotal)]];
  if (discount > 0) lines.push(["Discount", "- " + money(discount)]);
  if (deliveryFee > 0) lines.push(["Delivery Fee", money(deliveryFee)]);

  const noteLines = unpricedCount > 0
    ? doc.splitTextToSize(
        `${unpricedCount} item${unpricedCount === 1 ? "" : "s"} still awaiting price confirmation and not included in the total.`,
        CONTENT_R - MARGIN - 90)
    : [];
  const blockH = 6 + lines.length * 6 + 16 + Math.max(0, noteLines.length * 4.5 - 6);

  let y = startY + 8;
  if (y + blockH > PAGE_H - FOOTER_H - 4) { doc.addPage(); y = drawHeader(doc, ctx) + 10; }

  const topY = y;
  const left = CONTENT_R - 78;
  doc.setFont("helvetica", "normal"); doc.setFontSize(10);
  for (const [k, v] of lines) {
    setText(doc, TEXT2); doc.text(k, left, y);
    setText(doc, INK); doc.text(v, CONTENT_R, y, { align: "right" });
    y += 6;
  }

  y += 1;
  setLine(doc, INK, 0.5);
  doc.line(left, y, CONTENT_R, y);
  // Prominent grand total on a soft cream band.
  doc.setFillColor(CREAM[0], CREAM[1], CREAM[2]);
  doc.rect(left, y + 0.5, 78, 12, "F");
  const label = type === "receipt" ? "GRAND TOTAL" : paymentStatus === "Paid" ? "GRAND TOTAL" : "AMOUNT DUE";
  doc.setFont("helvetica", "bold"); doc.setFontSize(10); setText(doc, INK);
  doc.text(label, left + 3, y + 8);
  doc.setFontSize(13); setText(doc, type === "receipt" ? INK : ACCENT);
  doc.text(money(grand), CONTENT_R - 3, y + 8.3, { align: "right" });
  const endY = y + 12.5;

  // Left of totals: pricing note, and the PAID badge on receipts.
  if (noteLines.length) {
    doc.setFont("helvetica", "italic"); doc.setFontSize(8.5); setText(doc, MUTED);
    doc.text(noteLines, MARGIN, topY);
  }
  if (type === "receipt") {
    const by = endY - 11;
    setLine(doc, ACCENT, 0.4);
    doc.rect(MARGIN, by, 52, 11);
    doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); setText(doc, ACCENT);
    doc.text("PAID", MARGIN + 4, by + 4.8);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.5);
    doc.text("PAYMENT RECEIVED", MARGIN + 4, by + 8.6);
  }
  return endY;
}

// Builds the PDF and resolves to a jsPDF document.
// opts: { type: "invoice"|"receipt", items, totals, customer, number,
//         paymentMethod, whatsappNumber, discount?, deliveryFee?, date? }
export async function buildDocumentPdf(opts) {
  const { type, items, totals, customer, number, paymentMethod, whatsappNumber } = opts;
  const discount = Number(opts.discount) || 0;
  const deliveryFee = Number(opts.deliveryFee) || 0;
  const subtotal = totals.knownTotal;
  const grand = subtotal - discount + deliveryFee;
  const date = opts.date || new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const paymentStatus = type === "receipt" ? "Paid" : "Unpaid";
  const logo = await loadLogoPng();

  const ctx = {
    type, number, date, logo, customer, paymentMethod, paymentStatus,
    phone: formatPhone(whatsappNumber), subtotal, discount, deliveryFee, grand,
    unpricedCount: totals.unpricedCount,
  };

  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  doc.setProperties({ title: `${number} - Fast Frosty`, author: "Fast Frosty Supplies" });

  const headerBottom = drawHeader(doc, ctx);
  const tableTop = infoBlock(doc, ctx, headerBottom + 9) + 4;

  autoTable(doc, {
    startY: tableTop,
    margin: { left: MARGIN, right: MARGIN, top: 44, bottom: FOOTER_H + 4 },
    head: [["Item", "Qty", "Unit Price", "Total"]],
    body: items.map((item) => {
      const known = item.priceStatus === "known";
      return [
        item.customName,
        qtyText(item),
        known ? money(item.unitPrice) : "To confirm",
        known ? money(item.lineTotal) : "To confirm",
      ];
    }),
    theme: "plain",
    styles: { font: "helvetica", fontSize: 9.5, textColor: INK, cellPadding: { top: 3.6, bottom: 3.6, left: 2, right: 2 }, overflow: "linebreak", valign: "middle" },
    headStyles: { fillColor: CREAM, textColor: INK, fontStyle: "bold", fontSize: 8.5, cellPadding: { top: 3.2, bottom: 3.2, left: 2, right: 2 } },
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { cellWidth: 26, halign: "right" },
      2: { cellWidth: 36, halign: "right" },
      3: { cellWidth: 36, halign: "right", fontStyle: "bold" },
    },
    didParseCell: (d) => {
      if (d.section === "head" && d.column.index > 0) d.cell.styles.halign = "right";
      if (d.section === "body" && d.cell.text.join("") === "To confirm") {
        d.cell.styles.textColor = MUTED; d.cell.styles.fontStyle = "italic";
      }
    },
    rowPageBreak: "avoid",
    showHead: "everyPage",
    // Thin light rule under every row, drawn by hand so it works for wrapped rows.
    didDrawCell: (d) => {
      if (d.section === "body" || d.section === "head") {
        setLine(doc, d.section === "head" ? INK : RULE, d.section === "head" ? 0.3 : 0.2);
        doc.line(d.cell.x, d.cell.y + d.cell.height, d.cell.x + d.cell.width, d.cell.y + d.cell.height);
      }
    },
    // Header on continuation pages (page 1 already has it).
    willDrawPage: (d) => { if (d.pageNumber > 1) drawHeader(doc, ctx); },
  });

  drawTotals(doc, ctx, doc.lastAutoTable.finalY);

  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) { doc.setPage(p); drawFooter(doc, ctx, p, pages); }
  return doc;
}
