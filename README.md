# Fast Frosty Supplies

A fresh-food ordering platform for Fast Frosty Supplies, Eldoret. Customers
browse fresh produce, meat & poultry, and bundles, build a cart, and complete
their order through WhatsApp — no payment gateway, no traditional checkout.

React (Vite) frontend + Node.js/Express backend:

- `server/` — Express API. Serves `/api/products`, `/api/products/:id`,
  `/api/products/:id/related`, `/api/bundles`, `/api/categories`,
  `/api/settings`, and product photos under `/images`.
- `client/` — React app (Vite + React Router):
  - `/` — marketing homepage (hero slider, how it works, featured products, bulk/business section).
  - `/shop` — the product catalogue (search, categories, sort, bundles, wholesale section).
  - `/shop/:slug` — a dedicated page per major category (fruits, vegetables,
    meat-poultry, roots-tubers, herbs-greens) - same catalogue data, filtered.
  - `/product/:id` and `/bundle/:id` — a real, shareable page per item.
  - `/bulk-orders` — a separate bulk-ordering builder (choose products / type
    a list / paste or upload one) for restaurants, hotels, shops etc., with
    its own state (`client/src/bulk/`), ending in a WhatsApp request. This is
    intentionally not the same cart as the normal shop.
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
  `sale`, `localProduce`, `storage`, `availableToday`), `keywords`
  (including Swahili/Kenyan alternative names for search), and two fields
  used only by the bulk-order page: `altUnits` (e.g. Irish Potatoes can be
  ordered by `sack` or `kg`) and `bulkPrice`/`bulkMinimum` (a lower per-unit
  price once a quantity threshold is met - only applied when both are
  explicitly set on a product; never invented).
- `server/data/bundles.json` — produce bundles, each listing the products
  and quantities it contains.
- Product photos live in `server/public/images/`.

## Deploying on Vercel

This repository is configured as one Vercel project with two services:

- `client` — Vite/React frontend from `client/`
- `server` — Express API from `server/`

Public routing is handled by the root `vercel.json`:

- `/api/*` → `server`
- `/images/*` → `server`
- everything else → `client`

The browser uses same-origin URLs for `/api` and `/images`, so no frontend API-base environment variable is required.

Set these Vercel environment variables as needed:

- `WHATSAPP_NUMBER`
- `WHOLESALE_WHATSAPP_NUMBER` (optional; defaults to `WHATSAPP_NUMBER`)
- `DELIVERY_FEE` (optional)

Local development can still use the existing two-terminal setup, or `vercel dev` to run both services together.
