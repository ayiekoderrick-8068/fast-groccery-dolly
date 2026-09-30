import { fmt } from "../api";
import { unitPriceFor, lineTotalFor } from "./bulkPricing";

// A resolved, ready-to-display/send version of a bulk-order line: the raw
// item plus its live unit price and line total (or null when unknown).
export function resolveItem(item) {
  const unitPrice = item.matchedProduct
    ? unitPriceFor(item.matchedProduct, item.unit, item.quantity)
    : null;
  const priceStatus = unitPrice != null ? "known" : "to-confirm";
  const resolved = { ...item, unitPrice, priceStatus };
  resolved.lineTotal = lineTotalFor(resolved);
  return resolved;
}

function qtyLabel(item) {
  const q = Number(item.quantity);
  const n = Number.isInteger(q) ? q : q.toFixed(q < 1 ? 2 : 1).replace(/\.?0+$/, "");
  return `${n} ${item.unit}`;
}

export function generateOrderReference() {
  return `FFS-BULK-${Math.floor(1000 + Math.random() * 9000)}`;
}

// Builds the full WhatsApp bulk-order request, matching the agreed template.
// Every optional section is only included when it actually has a value -
// nothing is invented, nothing is padded with placeholders.
export function buildBulkWhatsAppMessage({ reference, items, totals, customer, fulfilment }) {
  const L = [];
  L.push("Hello Fast Frosty Supplies 👋", "");
  L.push("BULK ORDER REQUEST", "");
  L.push("Reference:", reference, "");

  L.push("CUSTOMER:");
  L.push(customer.name);
  if (customer.businessName.trim()) L.push(customer.businessName.trim());
  L.push(customer.customerType);
  L.push(customer.phone);
  L.push("");

  L.push("ORDER:", "");
  items.forEach((item, i) => {
    L.push(`${i + 1}. ${item.customName}`);
    if (item.priceStatus === "known") {
      L.push(qtyLabel(item) + " × " + fmt(item.unitPrice));
      L.push(fmt(item.lineTotal));
    } else {
      L.push(qtyLabel(item));
      L.push("Price to be confirmed");
    }
    L.push("");
  });

  L.push("ESTIMATED TOTAL:");
  L.push(fmt(totals.knownTotal));
  if (totals.unpricedCount > 0) {
    L.push("");
    L.push("ITEMS AWAITING PRICE CONFIRMATION:");
    L.push(String(totals.unpricedCount));
  }

  L.push("");
  L.push("FULFILMENT:");
  L.push(fulfilment.mode === "delivery" ? "Delivery" : "Pickup");
  L.push("");

  if (fulfilment.mode === "delivery") {
    L.push("Location:");
    L.push(fulfilment.location);
  } else {
    L.push("Pickup location and collection time will be confirmed through WhatsApp.");
  }

  L.push("");
  L.push("INVOICE REQUIRED:");
  L.push(customer.needsInvoice ? "Yes" : "No");
  if (customer.needsInvoice) {
    if (customer.invoiceBusinessName.trim()) L.push("Invoice Business Name: " + customer.invoiceBusinessName.trim());
    if (customer.kraPin.trim()) L.push("KRA PIN: " + customer.kraPin.trim());
    if (customer.invoiceEmail.trim()) L.push("Invoice Email: " + customer.invoiceEmail.trim());
  }

  if (customer.poReference.trim()) {
    L.push("");
    L.push("PO / Reference:");
    L.push(customer.poReference.trim());
  }

  if (customer.uploadedFileName) {
    L.push("");
    L.push("Attached list file (please attach separately in this chat):");
    L.push(customer.uploadedFileName);
  }

  L.push("");
  L.push("Please confirm availability, final pricing, delivery charges and delivery time.", "");
  L.push("Thank you.");
  return L.join("\n");
}
