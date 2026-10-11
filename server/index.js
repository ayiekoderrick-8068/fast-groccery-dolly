const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 4000;

const PRODUCTS_PATH = path.join(__dirname, "data", "products.json");
const BUNDLES_PATH = path.join(__dirname, "data", "bundles.json");

function loadProducts() {
  return JSON.parse(fs.readFileSync(PRODUCTS_PATH, "utf8"));
}
function loadBundles() {
  return JSON.parse(fs.readFileSync(BUNDLES_PATH, "utf8"));
}
// Discounted/sale pricing is not shown anywhere in the UI - the regular
// price is always what's displayed, charged, and sorted on.
function priceOf(p) {
  return p.price;
}

app.use(cors());
app.use("/images", express.static(path.join(__dirname, "public", "images")));

// SETTINGS — the owner's WhatsApp number lives in one place (an env var in
// production; falls back to this constant for local dev), never hardcoded
// elsewhere in the app.
const SETTINGS = {
  whatsappNumber: process.env.WHATSAPP_NUMBER || "254793810424",
  wholesaleWhatsappNumber: process.env.WHOLESALE_WHATSAPP_NUMBER || process.env.WHATSAPP_NUMBER || "254793810424",
  deliveryFee: process.env.DELIVERY_FEE ? Number(process.env.DELIVERY_FEE) : null, // null = "to be confirmed" based on location
  captainOrderFee: process.env.CAPTAIN_ORDER_FEE ? Number(process.env.CAPTAIN_ORDER_FEE) : 100, // flat KES charge per Captain Order
  openHour: 8,
  closeHour: 20,
};

app.get("/api/settings", (req, res) => res.json(SETTINGS));

app.get("/api/products", (req, res) => {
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

app.listen(PORT, () => console.log(`Fast Frosty API listening on http://localhost:${PORT}`));
