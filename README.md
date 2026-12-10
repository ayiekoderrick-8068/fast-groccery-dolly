# Fast Frosty Supplies

[![CI](https://github.com/ayiekoderrick-8068/fast-groccery-dolly/actions/workflows/ci.yml/badge.svg)](https://github.com/ayiekoderrick-8068/fast-groccery-dolly/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-5FA04E?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Vitest](https://img.shields.io/badge/tests-Vitest%20%2B%20node%3Atest-6E9F18)
![Vercel](https://img.shields.io/badge/deploy-Vercel-000000?logo=vercel&logoColor=white)

A fresh-food ordering platform for Fast Frosty Supplies, Eldoret. Customers
browse fresh produce, meat & poultry, and bundles, build a cart, and complete
their order through WhatsApp — no payment gateway, no traditional checkout.

| Home | Shop |
| --- | --- |
| ![Home page](docs/screenshots/home-desktop.png) | ![Shop page](docs/screenshots/shop-desktop.png) |

| Bulk orders | Mobile (home, category, bulk orders) |
| --- | --- |
| ![Bulk orders page](docs/screenshots/bulk-orders-desktop.png) | <img src="docs/screenshots/home-mobile.png" width="150" alt="Home on mobile"> <img src="docs/screenshots/shop-mobile.png" width="150" alt="Category page on mobile"> <img src="docs/screenshots/bulk-orders-mobile.png" width="150" alt="Bulk orders on mobile"> |

_Screenshots are captured from the Docker Compose stack described below._

## The problem it solves

Small food suppliers in Kenya take most orders over WhatsApp, usually from
photos of a handwritten price list. That is slow to browse, easy to
mis-quote and hard to do in bulk. This app gives customers a real catalogue
with live prices and stock status, then hands the finished order to the
supplier as a ready-to-send WhatsApp message — keeping the channel the
business and its customers already use, without building a payment or
order-management system they don't need.

## Features

- **Catalogue**: search (including Swahili/Kenyan names), category pages,
  sorting, stock status badges, per-product pages and produce bundles.
- **Cart and WhatsApp checkout**: right-side cart drawer, 0.5 kg steps for
  weight-priced items, delivery and optional flat "Captain Order" fee,
  validated Kenyan phone numbers, and a pre-filled WhatsApp order message.
- **Bulk orders**: a separate builder for restaurants, hotels and shops —
  build a table, paste a list, or upload one; bulk price tiers; PDF invoice
  and receipt generation; ends in a WhatsApp request to the wholesale number.
- **Honest pricing**: items without a confirmed price are never shown as
  "Ksh 0" — customers are sent to WhatsApp to ask instead.
- **Accessible modals** (focus trap, Escape, inert background) and a
  responsive layout.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, React Router 7, Vite 8, jsPDF (invoices) |
| Backend | Node.js 22, Express 4, JSON data files |
| Testing | Vitest + React Testing Library (frontend), `node:test` (backend) |
| Lint | Oxlint |
| Containers | Docker, Docker Compose, nginx (unprivileged) |
| CI | GitHub Actions |
| Hosting | Vercel (two Services in one project) |

## Architecture

```mermaid
flowchart LR
    Browser -->|"/ , /shop, /images"| Web
    Browser -->|"/api/*"| Web
    subgraph Docker Compose
        Web["web: nginx (non-root)<br/>static React build + SPA fallback<br/>proxies /api"] -->|"api:4000"| API["api: Express (non-root)<br/>products.json / bundles.json"]
    end
    Browser -.->|"wa.me link with prefilled order"| WhatsApp[(WhatsApp)]
```

- The React app is a static bundle; it calls same-origin `/api/...`.
- In **Docker**, nginx serves the bundle (including product images from
  `client/public/images`) and reverse-proxies `/api` to the Express container.
- On **Vercel**, root `vercel.json` defines two Services and rewrites `/api/*`
  to the Express service — the same shape, without nginx.
- In **local development**, Vite's dev server proxies `/api` and `/images`
  to `localhost:4000`.
- Orders never touch the server: the browser builds a `https://wa.me/<number>?text=...`
  link and opens it. The server only supplies catalogue data and settings.

## Project structure

```
.
├── client/                   React + Vite frontend
│   ├── src/
│   │   ├── pages/            Landing, Shop, CategoryPage, ProductPage, BulkOrders, ...
│   │   ├── components/       ProductCard, CartDrawer, CheckoutModal, bulk/ ...
│   │   ├── cart/             Cart state (context + localStorage persistence)
│   │   ├── bulk/             Bulk pricing, list parsing, WhatsApp message, invoice PDF
│   │   ├── lib/              Product helpers, categories, sort options
│   │   └── test/             Test setup, fixtures and in-memory fake API
│   ├── Dockerfile            Build stage + non-root nginx runtime
│   └── nginx.conf.template   SPA fallback, /api proxy, caching, /healthz
├── server/                   Express API
│   ├── app.js                createApp(): routes, validation, error handling
│   ├── index.js              Starts the server (also the Vercel entrypoint)
│   ├── data/                 products.json, bundles.json
│   ├── public/images/        Product photos (for local development)
│   ├── test/                 node:test suites and synthetic fixtures
│   └── Dockerfile
├── compose.yaml              `docker compose up --build`
├── .github/workflows/ci.yml  Continuous integration
├── vercel.json               Vercel Services deployment config
├── .env.example              Documented configuration (placeholders only)
├── docs/screenshots/         README images
└── legacy/index.html         The original single-file version, kept for reference
```

Routes served by the React app:

- `/` — marketing homepage (hero slider, how it works, featured products, bulk/business section).
- `/shop` — the product catalogue (search, categories, sort, bundles, wholesale section).
- `/shop/:slug` — a dedicated page per major category (fruits, vegetables,
  meat-poultry, roots-tubers, herbs-greens) - same catalogue data, filtered.
- `/product/:id` and `/bundle/:id` — a real, shareable page per item.
- `/bulk-orders` — a separate bulk-ordering builder (choose products / type
  a list / paste or upload one), with its own state (`client/src/bulk/`),
  ending in a WhatsApp request. This is intentionally not the same cart as
  the normal shop.
- `/about`, `/contact` — static info pages.

## Running locally

### Option 1: Docker (recommended)

Requires Docker with the Compose plugin.

```bash
docker compose up --build
```

Open <http://localhost:8080>. Stop with `Ctrl+C`, and clean up with
`docker compose down`.

- `web` (nginx, port 8080) serves the app and proxies `/api` to `api`.
- `api` (Express, port 4000) is only reachable from the web container; it is
  not published to the host.
- Both containers run as non-root users with a read-only root filesystem,
  all Linux capabilities dropped and `no-new-privileges`.
- Both define health checks (`docker compose ps` shows `healthy`), and `web`
  starts only once `api` is healthy.
- To change the port or any setting, copy `.env.example` to `.env` first
  (for example `WEB_PORT=3000`).

### Option 2: Node.js (two terminals)

Requires Node.js 22 or newer.

```bash
# 1) backend API — http://localhost:4000
cd server
npm ci
npm run dev

# 2) frontend — http://localhost:5173
cd client
npm ci
npm run dev
```

The frontend dev server proxies `/api` and `/images` to `http://localhost:4000`
(see `client/vite.config.js`), so just open http://localhost:5173.

## Configuration

Copy `.env.example` to `.env` (git-ignored) to override defaults. Every
variable is optional. Docker Compose reads `.env` automatically; for the plain
Node.js setup, export the variables in your shell. On Vercel, set them in the
project's environment variables.

| Variable | Used by | Purpose | Default |
| --- | --- | --- | --- |
| `PORT` | api | Port the API listens on | `4000` |
| `WHATSAPP_NUMBER` | api | Number orders are sent to (country code, digits only) | the public business number already shown on the site |
| `WHOLESALE_WHATSAPP_NUMBER` | api | Number for bulk/business enquiries | `WHATSAPP_NUMBER` |
| `DELIVERY_FEE` | api | Flat delivery fee in Ksh; unset = "to be confirmed" | unset |
| `CAPTAIN_ORDER_FEE` | api | Flat fee for a Captain Order, in Ksh | `100` |
| `CORS_ORIGINS` | api | Comma-separated browser origins allowed to call the API | unset = any origin (public, read-only API) |
| `VITE_API_BASE` | client (build time) | API origin if it is not same-origin | unset (same-origin `/api`) |
| `WEB_PORT` | compose | Host port for the web container | `8080` |

Invalid numeric values (for example `DELIVERY_FEE=free`) fall back to the
default instead of being served as `NaN`. The default WhatsApp number is the
business's public contact number (it is printed on the Contact page and
footer), not a secret.

## Testing

```bash
# Backend (Node's built-in test runner, no extra dependencies)
cd server
npm test                 # run
npm run test:coverage    # run with coverage

# Frontend (Vitest + React Testing Library, jsdom)
cd client
npm test                 # run once
npm run test:watch       # watch mode
npm run test:coverage    # run with coverage
npm run lint             # Oxlint
```

Current results (local run at the time of writing; CI re-runs them on every push):

| Suite | Tests | Coverage |
| --- | --- | --- |
| Backend (`server/`) | 48 passing | `app.js`: 100% lines, 97.65% branches |
| Frontend (`client/`) | 112 passing | 57.1% lines overall (see note) |

What is tested:

- **Backend**: product list (category / featured / popular / search / every
  sort mode), single product and related products, unknown and malformed ids,
  categories, bundles, settings, health, JSON 404s, query-parameter validation,
  CORS allow-list, env parsing and the generic 500 handler. API tests run
  against synthetic fixtures, and a separate read-only suite checks the real
  catalogue (unique ids, required fields, images exist, bundles reference real
  products).
- **Frontend**: product cards, cart quantities and persistence, Shop and
  category pages (filter, search, sort, empty and error states), cart totals,
  checkout validation and the exact WhatsApp message, bulk pricing, list
  parsing, bulk message generation and submission.

Tests are deterministic and offline: `fetch` is replaced by an in-memory
fake of the API, `window.open` is mocked, and a test fails if anything tries to
reach another origin — **no real WhatsApp message can be sent**, and no
production data is read or written by the API tests.

Coverage note: the frontend figure is a whole-source number. Presentational
pages and the invoice PDF generator (`Landing`, `ProductPage`,
`MeatPoultryPage`, `Header`, `Footer`, `invoicePdf.js`, ...) have no tests yet;
the cart, checkout, shop and bulk-order logic is where the coverage is.

## Continuous integration

`.github/workflows/ci.yml` runs on every push and pull request with read-only
permissions and cancels superseded runs. It has three jobs:

1. **Frontend**: `npm ci` → lint → tests with coverage → production build.
2. **Backend**: `npm ci` → tests with coverage.
3. **Docker**: validates `compose.yaml`, builds both images, starts the stack
   with `docker compose up --wait` (health checks must pass) and smoke-tests
   `/healthz`, `/api/health`, `/api/products`, an SPA deep link and a product
   image through the web container.

npm dependencies are cached with `actions/setup-node`. The workflow only
verifies changes — it does not deploy.

## API reference

Base path `/api`. All endpoints are read-only `GET` requests returning JSON.
Errors use the shape `{ "error": "message" }`.

| Endpoint | Description |
| --- | --- |
| `GET /api/health` | Liveness check: `{ "ok": true }` |
| `GET /api/settings` | WhatsApp numbers, delivery fee (`null` = to be confirmed), Captain Order fee, opening hours |
| `GET /api/categories` | `["All", ...category names]` |
| `GET /api/products` | Product list, optionally filtered and sorted (below) |
| `GET /api/products/:id` | One product, or `404` |
| `GET /api/products/:id/related` | Up to 4 other products in the same category (in-stock first), or `404` |
| `GET /api/bundles` | All bundles |
| `GET /api/bundles/:id` | One bundle, or `404` |
| `GET /images/<file>` | Product photos (served by the API in local development) |

`GET /api/products` query parameters (each must appear at most once, otherwise `400`):

| Parameter | Values |
| --- | --- |
| `category` | A category name, or `All` |
| `search` | Free text; every word must match name, keywords or category |
| `featured`, `popular` | `true` to keep only flagged products |
| `sort` | `popular`, `price_asc`, `price_desc`, `name_asc`, `newest` (unknown values are ignored) |

```bash
curl 'http://localhost:8080/api/products?category=Fruits&sort=price_asc'
curl 'http://localhost:8080/api/products/irish_potatoes'
curl -i 'http://localhost:8080/api/products/nope'      # 404 {"error":"Product not found"}
curl -i 'http://localhost:8080/api/products?search=a&search=b'   # 400
```

## Products & bundles

- `server/data/products.json` — each product has a name, category, price,
  optional `discountPrice` (not displayed anywhere), `stock` (used for
  In/Low/Out of Stock), `unit`, `qtyType` (`"weight"` for kg-stepped items
  like meat, `"count"` for piece/sack/bunch items), badge-driving fields
  (`featured`, `popular`, `sale`, `localProduce`, `storage`, `availableToday`),
  `keywords` (including Swahili/Kenyan alternative names for search), and two
  fields used only by the bulk-order page: `altUnits` (e.g. Irish Potatoes can
  be ordered by `sack` or `kg`) and `bulkPrice`/`bulkMinimum` (a lower
  per-unit price once a quantity threshold is met — only applied when both
  are explicitly set on a product; never invented).
- `server/data/bundles.json` — produce bundles, each listing the products
  and quantities it contains.
- Product photos are served from `client/public/images/` in production
  (Vercel's Express runtime ignores `express.static`, so the server can't
  serve them there; nginx serves them in Docker). A copy also lives in
  `server/public/images/` purely so the server can serve them during local
  development.

## Deploying on Vercel

This repository is configured as **one Vercel project made of two Services**
(root `vercel.json`):

- `client` — Vite/React frontend from `client/`, mounted at `/`
- `server` — Express API from `server/`, mounted at `/api`

**Important:** when importing the repo (or reconfiguring an existing
project), Vercel detects both apps and asks whether to import them as
standalone projects or grouped as Services - you must choose **Services**.
Adding a `services`-shaped `vercel.json` to a project that was already
created as a standalone (non-Services) project does not retroactively turn
it into a Services project; it has to be created/reconfigured as Services
from that import screen for the `vercel.json` routing to take effect at all.

Public routing is handled by the top-level `rewrites` in `vercel.json`:

- `/api/*` → `server`
- everything else → `client`

The `client` service has its own nested `rewrites` (SPA fallback to
`/index.html`) so React Router routes like `/shop` work on direct
navigation/refresh.

The browser uses same-origin URLs for `/api`, so no frontend API-base
environment variable is required (`VITE_API_BASE` exists in the client code
as an escape hatch only, for if the API is ever split into its own
deployment again).

Product images are served from `client/public/images/` (Vercel's Express
runtime ignores `express.static`, so the server can't serve them in
production) - there's deliberately no `/images/*` rewrite to the server.

Set these Vercel environment variables as needed: `WHATSAPP_NUMBER`,
`WHOLESALE_WHATSAPP_NUMBER` (optional; defaults to `WHATSAPP_NUMBER`),
`DELIVERY_FEE` (optional), `CAPTAIN_ORDER_FEE` (optional) and `CORS_ORIGINS`
(optional).

Local development can still use the two-terminal setup, or `vercel dev` to
run both services together. The Docker setup is for local use and
self-hosting; it is not used by Vercel, and `server/index.js` keeps its
listen-on-import behaviour so the Vercel entrypoint is unchanged.

> If Vercel's Git integration is connected to this repository, pushing a
> branch typically creates a preview deployment, and merging to `master`
> deploys production. CI itself never deploys.

## Engineering decisions and limitations

- **JSON files instead of a database.** The catalogue is small, edited by
  hand and versioned in Git, so a database would add infrastructure without
  adding value. The trade-off: no inventory decrement, no order history and
  no admin UI; `stock` is a static number maintained by the owner. The API
  re-reads the files on each request, which is simple and always fresh but
  would not scale to a large catalogue.
- **WhatsApp as the checkout.** There are no payments or accounts, by design.
  The server never sees an order; confirmation, payment and delivery
  scheduling happen in the WhatsApp conversation.
- **Docker uses nginx in front of Express** to mirror Vercel's same-origin
  `/api` routing, so the browser code is identical in every environment.
- **Open CORS by default.** The API is public and read-only; set
  `CORS_ORIGINS` to restrict it. No authentication was added because there is
  nothing to protect.
- **Dependency-light testing.** The backend uses Node's built-in test runner,
  so it adds no dev dependencies; the frontend uses Vitest because it shares
  Vite's config.
- **Known gaps.** Frontend test coverage is partial (see Testing). Product
  images are duplicated between `client/public/images` and
  `server/public/images`. `legacy/index.html` is an archived page that still
  contains the public business number as a literal. The default WhatsApp
  number in `server/app.js` is the same public number, used only when
  `WHATSAPP_NUMBER` is not set.
