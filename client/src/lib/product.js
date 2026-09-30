// Shared display logic for a "product-like" cart line: a real product or a
// bundle. Both have {id, name, price, image}; only products have stock,
// qtyType, storage, etc. Bundles are always in stock and count-based.

export function isBundle(item) {
  return typeof item?.id === "string" && item.id.startsWith("bundle-");
}

export function qtyStep(item) {
  return item?.qtyType === "weight" ? 0.5 : 1;
}

export function minQty(item) {
  return qtyStep(item);
}

// "1.5 kg" for anything priced per kg (whether picked in 0.5kg steps like
// meat, or whole-kg steps like most produce), otherwise just "2".
export function formatQty(item, qty) {
  if (item?.unit === "kg") return `${qty} kg`;
  return String(qty);
}

export function stockStatus(item) {
  if (isBundle(item)) return { label: "In Stock", tone: "ok" };
  const stock = item.stock ?? 0;
  if (stock <= 0) return { label: "Out of Stock", tone: "bad" };
  if (stock <= 8) return { label: "Low Stock", tone: "warn" };
  return { label: "In Stock", tone: "ok" };
}

// Badges shown on a card/page. Produce and meat draw from different fields
// so the two catalogues read distinctly instead of blurring together.
export function getBadges(item) {
  if (isBundle(item)) return [{ label: "Bundle", tone: "bundle" }];

  const badges = [];
  if (item.sale && item.discountPrice != null && item.discountPrice < item.price) {
    badges.push({ label: "Sale", tone: "sale" });
  }
  if (item.category === "Meat & Poultry") {
    if (item.storage) badges.push({ label: item.storage, tone: "storage" });
    if (item.availableToday) badges.push({ label: "Available Today", tone: "today" });
  } else {
    if (item.featured) badges.push({ label: "Fresh Today", tone: "fresh" });
    if (item.localProduce) badges.push({ label: "Local Produce", tone: "local" });
  }
  if (item.popular) badges.push({ label: "Best Seller", tone: "bestseller" });
  return badges;
}

export function unitLabel(item) {
  if (isBundle(item)) return null;
  return item.unit || null;
}
