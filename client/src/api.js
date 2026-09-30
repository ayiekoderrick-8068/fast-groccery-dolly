// Talks to the Node/Express backend. In dev, Vite proxies /api and /images
// to http://localhost:4000 (see vite.config.js). In production, client and
// server deploy as one Vercel project made of two Services (see root
// vercel.json): a top-level rewrite routes /api same-origin to the server
// service, so VITE_API_BASE is left unset and defaults to "". It exists as
// an escape hatch only, in case the API is ever split into its own
// deployment again. /images is served directly by the client service
// itself (see client/public/images) and never needs this base either way.
const BASE = import.meta.env.VITE_API_BASE || "";

async function getJSON(path) {
  const res = await fetch(BASE + path);
  if (!res.ok) throw new Error(`${path} failed: ${res.status}`);
  return res.json();
}

export const api = {
  settings: () => getJSON("/api/settings"),
  categories: () => getJSON("/api/categories"),
  products: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return getJSON(`/api/products${qs ? `?${qs}` : ""}`);
  },
  product: (id) => getJSON(`/api/products/${id}`),
  related: (id) => getJSON(`/api/products/${id}/related`),
  bundles: () => getJSON("/api/bundles"),
  bundle: (id) => getJSON(`/api/bundles/${id}`),
};

// A weight-variant cart line (e.g. "Beef, 1/2 kg") is encoded as
// "<productId>__w<index>", where index looks up product.weightVariants.
// This keeps the shared cart/drawer/checkout code working unchanged - it
// only ever deals with an "item" {id, name, price, unit, image, ...},
// exactly like it already does for bundles (id starting with "bundle-").
const WEIGHT_VARIANT_SEP = "__w";

export function makeWeightVariantId(productId, variantIndex) {
  return `${productId}${WEIGHT_VARIANT_SEP}${variantIndex}`;
}

function parseWeightVariantId(id) {
  const i = id.lastIndexOf(WEIGHT_VARIANT_SEP);
  if (i === -1) return null;
  const productId = id.slice(0, i);
  const index = Number(id.slice(i + WEIGHT_VARIANT_SEP.length));
  if (Number.isNaN(index)) return null;
  return { productId, index };
}

async function resolveWeightVariantItem(productId, index) {
  const base = await api.product(productId);
  const variant = base.weightVariants?.[index];
  if (!variant) throw new Error(`Unknown weight variant ${index} for ${productId}`);
  // The weight is baked into the name/unit so the shared cart/WhatsApp
  // formatting (which only knows "name", "price", "unit") renders it
  // correctly without any special-casing elsewhere: "Beef" @ unit ""
  // with qty 2 reads as "Beef × 2 - Ksh 700" once the name carries the
  // weight: "Beef — 1/2 kg".
  return {
    ...base,
    id: makeWeightVariantId(productId, index),
    name: `${base.name} — ${variant.label}`,
    price: variant.price,
    unit: "",
    // The weight is fixed by the variant choice - what's being counted now
    // is whole portions of it (qty 2 = two 1/2kg portions), not fractional
    // kg, so this always steps by whole numbers regardless of the base
    // product's own qtyType.
    qtyType: "count",
    weightVariants: undefined,
    baseProductId: productId,
    variantLabel: variant.label,
  };
}

// A cart line can be a real product, a bundle (id starts with "bundle-"),
// or a weight-variant of a product (id like "beef__w1"). This fetches
// whichever one it actually is.
export function fetchItem(id) {
  if (id.startsWith("bundle-")) return api.bundle(id);
  const variant = parseWeightVariantId(id);
  if (variant) return resolveWeightVariantItem(variant.productId, variant.index);
  return api.product(id);
}

export function imageUrl(path) {
  // Images are always served by the client itself (client/public/images),
  // never by the API server, so this deliberately ignores BASE - unlike
  // getJSON, which does need BASE to reach a cross-origin API project.
  return path || "";
}

export function fmt(n) {
  return "Ksh " + Number(n).toLocaleString("en-US");
}

// Sale/discount pricing is intentionally not shown anywhere in the UI -
// the regular price is always the price charged and displayed.
export function priceOf(p) {
  return p.price;
}

// A handful of products (e.g. from a handwritten price list where a price
// wasn't legible/confirmed) have `priceToConfirm: true` and `price: 0` as a
// placeholder. Never render that 0 as a real amount - check this first.
export function isPriceConfirmed(p) {
  return !p.priceToConfirm;
}
