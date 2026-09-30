const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 4000;

const PRODUCTS_PATH = path.join(__dirname, "data", "products.json");

function loadProducts() {
  return JSON.parse(fs.readFileSync(PRODUCTS_PATH, "utf8"));
}

app.use(cors());
app.use("/images", express.static(path.join(__dirname, "public", "images")));

// SETTINGS — same knobs the old single-file site had.
const SETTINGS = {
  whatsappNumber: "254793810424",
  deliveryFee: null, // null = "to be confirmed" based on location
  openHour: 8,
  closeHour: 20,
};

app.get("/api/settings", (req, res) => res.json(SETTINGS));

app.get("/api/products", (req, res) => {
  const { category, search, featured, onSale } = req.query;
  let list = loadProducts();

  if (category && category !== "All") {
    list = list.filter((p) => p.category === category);
  }
  if (featured === "true") list = list.filter((p) => p.featured);
  if (onSale === "true") list = list.filter((p) => p.sale && p.discountPrice != null && p.discountPrice < p.price);
  if (search) {
    const q = search.trim().toLowerCase();
    list = list.filter((p) => {
      const hay = (p.name + " " + p.keywords.join(" ") + " " + p.category).toLowerCase();
      return q.split(/\s+/).every((w) => hay.includes(w));
    });
  }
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

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`Fast Frosty API listening on http://localhost:${PORT}`));
