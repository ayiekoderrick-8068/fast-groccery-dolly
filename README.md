# Fast Frosty Supplies

A fresh-food ordering platform for Fast Frosty Supplies, Eldoret. Customers
browse fresh produce, meat & poultry, and bundles, build a cart, and complete
their order through WhatsApp — no payment gateway, no traditional checkout.

React (Vite) frontend + Node.js/Express backend:

- `server/` — Express API. Serves `/api/products`, `/api/products/:id`,
  `/api/products/:id/related`, `/api/bundles`, `/api/categories`,
  `/api/settings`, and product photos under `/images`.
- `client/` — React app (Vite + React Router):
  - `/` — marketing homepage (hero, how it works, featured products, bulk/business section).
  - `/shop` — the product catalogue (search, categories, sort, bundles, wholesale section).
  - `/product/:id` and `/bundle/:id` — a real, shareable page per item.
  - `/about`, `/contact` — static info pages.
  - Cart is a right-side drawer (not a page) with a WhatsApp checkout modal.
- `legacy/index.html` — the original single-file version, kept for reference.

## Running locally

Two terminals:

```bash
# 1) backend API — http://localhost:4000
cd server
npm install
npm run dev

# 2) frontend — http://localhost:5173
cd client
npm install
npm run dev
```

The frontend dev server proxies `/api` and `/images` to `http://localhost:4000`
(see `client/vite.config.js`), so just open http://localhost:5173.

## Settings

Configured in `server/index.js` (the `SETTINGS` object), overridable via
environment variables so the number is never hardcoded in the UI:

- `WHATSAPP_NUMBER`: the number orders are sent to (country code, digits only).
- `WHOLESALE_WHATSAPP_NUMBER`: number for bulk/business enquiries (defaults to `WHATSAPP_NUMBER`).
- `DELIVERY_FEE`: a flat fee in Ksh, or unset while the fee depends on location.

## Products & bundles

- `server/data/products.json` — each product has a name, category, price,
  optional `discountPrice`, `stock` (used for In/Low/Out of Stock), `unit`,
  `qtyType` (`"weight"` for kg-stepped items like meat, `"count"` for
  piece/sack/bunch items), badges-driving fields (`featured`, `popular`,
  `sale`, `localProduce`, `storage`, `availableToday`), and `keywords`
  (including Swahili/Kenyan alternative names for search).
- `server/data/bundles.json` — produce bundles, each listing the products
  and quantities it contains.
- Product photos live in `server/public/images/`.

## Deploying

- **Backend**: deploy `server/` to Render or Railway (Node web service,
  `npm install && npm start`), with `WHATSAPP_NUMBER` set as an env var. Note
  the deployed URL.
- **Frontend**: set `VITE_API_BASE` to that backend URL when building
  (`client/.env`: `VITE_API_BASE=https://your-api.onrender.com`), then
  `npm run build` and deploy `client/dist` (GitHub Pages, Vercel, Netlify, or
  serve it from the same Render service as static files).
