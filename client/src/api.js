// Talks to the Node/Express backend. In dev, Vite proxies /api and /images
// to http://localhost:4000 (see vite.config.js). In production, set
// VITE_API_BASE to the deployed backend's URL.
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

// A cart line can be a real product or a bundle (id starts with "bundle-").
// This fetches whichever one it actually is.
export function fetchItem(id) {
  return id.startsWith("bundle-") ? api.bundle(id) : api.product(id);
}

export function imageUrl(path) {
  if (!path) return "";
  return path.startsWith("http") ? path : BASE + path;
}

export function fmt(n) {
  return "Ksh " + Number(n).toLocaleString("en-US");
}

export function onSale(p) {
  return p.sale === true && p.discountPrice != null && p.discountPrice < p.price;
}

export function priceOf(p) {
  return onSale(p) ? p.discountPrice : p.price;
}
