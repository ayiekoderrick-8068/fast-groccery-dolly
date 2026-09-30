// Bulk-order pricing/units logic. Separate from the normal cart's priceOf()
// in api.js on purpose - bulk pricing must never leak into the regular
// shop/cart flow, and vice versa.

export const UNIT_OPTIONS = ["kg", "g", "piece", "pieces", "bunch", "crate", "sack", "box", "tray", "packet"];

// Units a given catalog product may be ordered in. Falls back to just its
// own catalog unit when the product doesn't define `altUnits` - most
// products only make sense in the one unit they're already sold in.
export function unitOptionsFor(product) {
  if (!product) return UNIT_OPTIONS;
  return product.altUnits && product.altUnits.length ? product.altUnits : [product.unit];
}

// The per-unit price to use for a matched catalog product, given the unit
// the customer picked. Bulk pricing only applies when the product has it
// AND the order is in the product's own catalog unit AND meets the
// bulkMinimum - never invented, never applied to a different unit.
export function unitPriceFor(product, unit, quantity) {
  if (!product) return null;
  if (
    product.bulkPrice != null &&
    product.bulkMinimum != null &&
    unit === product.unit &&
    Number(quantity) >= product.bulkMinimum
  ) {
    return product.bulkPrice;
  }
  return product.price;
}

// Line total for one bulk-order row. Returns null when the price isn't
// known yet (unmatched/unknown product) - callers must not invent one.
export function lineTotalFor(item) {
  if (item.priceStatus !== "known" || item.unitPrice == null) return null;
  return item.unitPrice * Number(item.quantity || 0);
}

// Rough total weight in kg, for the "Approx. X kg" metric. Only counts rows
// actually measured in kg or g; everything else (piece/bunch/sack/...) has
// no fixed weight we can assume, so it's left out rather than guessed.
export function approxWeightKg(items) {
  return items.reduce((sum, item) => {
    const q = Number(item.quantity) || 0;
    if (item.unit === "kg") return sum + q;
    if (item.unit === "g") return sum + q / 1000;
    return sum;
  }, 0);
}

export function computeBulkTotals(items) {
  let knownTotal = 0;
  let unpricedCount = 0;
  for (const item of items) {
    const total = lineTotalFor(item);
    if (total == null) unpricedCount += 1;
    else knownTotal += total;
  }
  return {
    itemCount: items.length,
    knownTotal,
    unpricedCount,
    approxWeightKg: approxWeightKg(items),
  };
}
