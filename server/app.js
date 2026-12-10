const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");

// Default data locations. Kept as literal path.join(__dirname, ...) calls so
// Vercel's file tracing still bundles server/data with the function.
const DEFAULT_PRODUCTS_PATH = path.join(__dirname, "data", "products.json");
const DEFAULT_BUNDLES_PATH = path.join(__dirname, "data", "bundles.json");
const DEFAULT_IMAGES_DIR = path.join(__dirname, "public", "images");

// The owner's public WhatsApp business number. It is already published on
// the site (Contact page, footer, legacy page), so it is not a secret; it is
// only the fallback used when WHATSAPP_NUMBER is not configured.
const DEFAULT_WHATSAPP_NUMBER = "254793810424";

// Reads a non-negative number from an env value; falls back when unset or
// malformed so a typo in configuration can never put NaN on the wire.
function numberFromEnv(value, fallback) {
  if (value === undefined || value === null || String(value).trim() === "") return fallback;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

// SETTINGS - the owner's WhatsApp number lives in one place (an env var in
// production; falls back to a public constant for local dev), never
// hardcoded elsewhere in the app.
function buildSettings(env = process.env) {
  const whatsappNumber = env.WHATSAPP_NUMBER || DEFAULT_WHATSAPP_NUMBER;
  return {
    whatsappNumber,
    wholesaleWhatsappNumber: env.WHOLESALE_WHATSAPP_NUMBER || whatsappNumber,
    deliveryFee: numberFromEnv(env.DELIVERY_FEE, null), // null = "to be confirmed" based on location
    captainOrderFee: numberFromEnv(env.CAPTAIN_ORDER_FEE, 100), // flat KES charge per Captain Order
    openHour: 8,
    closeHour: 20,
  };
}

// CORS_ORIGINS is an optional comma-separated allow-list. Unset keeps the
// original behaviour (any origin may read this public, read-only API).
function corsOptionsFromEnv(env = process.env) {
  const raw = (env.CORS_ORIGINS || "").trim();
  if (!raw) return {};
  const allowed = raw.split(",").map((o) => o.trim()).filter(Boolean);
  return {
    origin(origin, callback) {
      // Same-origin / non-browser requests send no Origin header.
      if (!origin || allowed.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
  };
}

// Discounted/sale pricing is not shown anywhere in the UI - the regular
// price is always what's displayed, charged, and sorted on.
function priceOf(p) {
  return p.price;
}

const QUERY_KEYS = ["category", "search", "featured", "popular", "sort"];

function createApp(options = {}) {
  const {
    productsPath = DEFAULT_PRODUCTS_PATH,
    bundlesPath = DEFAULT_BUNDLES_PATH,
    imagesDir = DEFAULT_IMAGES_DIR,
    settings = buildSettings(),
    env = process.env,
  } = options;

  const loadProducts = () => JSON.parse(fs.readFileSync(productsPath, "utf8"));
  const loadBundles = () => JSON.parse(fs.readFileSync(bundlesPath, "utf8"));

  const app = express();
  app.disable("x-powered-by");
  app.use(cors(corsOptionsFromEnv(env)));
  app.use("/images", express.static(imagesDir));

  app.get("/api/settings", (req, res) => res.json(settings));

  app.get("/api/products", (req, res) => {
    // Query values must be plain strings; ?search=a&search=b (an array) or
    // ?search[x]=1 (an object) would otherwise throw inside the handler.
    for (const key of QUERY_KEYS) {
      if (req.query[key] !== undefined && typeof req.query[key] !== "string") {
        return res.status(400).json({ error: `Invalid query parameter: ${key}` });
      }
    }
    const { category, search, featured, popular, sort } = req.query;
    let list = loadProducts();

    if (category && category !== "All") {
      list = list.filter((p) => p.category === category);
    }
    if (featured === "true") list = list.filter((p) => p.featured);
    if (popular === "true") list = list.filter((p) => p.popular);
    if (search) {
      const q = search.trim().toLowerCase();
      list = list.filter((p) => {
        const hay = (p.name + " " + p.keywords.join(" ") + " " + p.category).toLowerCase();
        return q.split(/\s+/).every((w) => hay.includes(w));
      });
    }

    if (sort === "price_asc") list = [...list].sort((a, b) => priceOf(a) - priceOf(b));
    else if (sort === "price_desc") list = [...list].sort((a, b) => priceOf(b) - priceOf(a));
    else if (sort === "name_asc") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === "newest") list = [...list].reverse(); // later entries were added more recently
    else if (sort === "popular") list = [...list].sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0));

    res.json(list);
  });

  app.get("/api/products/:id", (req, res) => {
    const product = loadProducts().find((p) => p.id === req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  });

  app.get("/api/products/:id/related", (req, res) => {
    const list = loadProducts();
    const product = list.find((p) => p.id === req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    const related = list
      .filter((p) => p.category === product.category && p.id !== product.id)
      .sort((a, b) => (b.stock > 0 ? 1 : 0) - (a.stock > 0 ? 1 : 0))
      .slice(0, 4);
    res.json(related);
  });

  app.get("/api/categories", (req, res) => {
    const list = loadProducts();
    const cats = ["All", ...new Set(list.map((p) => p.category))];
    res.json(cats);
  });

  app.get("/api/bundles", (req, res) => res.json(loadBundles()));

  app.get("/api/bundles/:id", (req, res) => {
    const bundle = loadBundles().find((b) => b.id === req.params.id);
    if (!bundle) return res.status(404).json({ error: "Bundle not found" });
    res.json(bundle);
  });

  app.get("/api/health", (req, res) => res.json({ ok: true }));

  // Unknown API routes get a JSON 404 instead of Express's default HTML page.
  app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

  // Last-resort error handler: log the detail server-side, never leak it.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

module.exports = { createApp, buildSettings, corsOptionsFromEnv, numberFromEnv };
