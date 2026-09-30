# Fast Frosty Supplies

Online grocery ordering site for Fast Frosty Supplies, Eldoret. Customers browse
the catalogue, view each product on its own page, fill a cart, enter their
delivery details, and the finished order opens in WhatsApp addressed to the shop.

Rebuilt as a React (Vite) frontend + Node.js/Express backend:

- `server/` — Express API. Serves `/api/products`, `/api/products/:id`,
  `/api/products/:id/related`, `/api/categories`, `/api/settings`, and the
  product photos under `/images`.
- `client/` — React app (Vite + React Router). Routes: `/` (catalogue),
  `/product/:id` (a real, shareable page per product), `/cart` (checkout →
  WhatsApp).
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

Edit `server/index.js`, the `SETTINGS` object near the top:

- `whatsappNumber`: the number orders are sent to (country code, digits only).
- `deliveryFee`: a flat fee in Ksh, or `null` while the fee depends on location.
- `openHour` / `closeHour`: opening hours (kept for a future "Open now" status).

## Products

Edit `server/data/products.json`. Each product has a name, category, price,
optional `discountPrice`, `stock` (0 shows "Out of stock"), an `image` path
under `/images`, and more. Product photos live in `server/public/images/`.

## Deploying

- **Backend**: deploy `server/` to Render or Railway (Node web service,
  `npm install && npm start`). Note the deployed URL.
- **Frontend**: set `VITE_API_BASE` to that backend URL when building
  (`client/.env`: `VITE_API_BASE=https://your-api.onrender.com`), then
  `npm run build` and deploy `client/dist` (GitHub Pages, Vercel, Netlify, or
  serve it from the same Render service as static files).
