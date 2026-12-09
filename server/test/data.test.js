// Integrity checks on the REAL catalogue files. These only read the data
// (never write it) and catch the mistakes that would break the live shop:
// duplicate ids, dangling bundle references, missing images, bad prices.
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const fs = require("fs");

const root = path.join(__dirname, "..");
const products = JSON.parse(fs.readFileSync(path.join(root, "data", "products.json"), "utf8"));
const bundles = JSON.parse(fs.readFileSync(path.join(root, "data", "bundles.json"), "utf8"));

describe("data/products.json", () => {
  test("has products and unique ids", () => {
    assert.ok(products.length > 0);
    const ids = products.map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length, "duplicate product id");
  });

  test("every product has the fields the UI and search depend on", () => {
    for (const p of products) {
      assert.equal(typeof p.id, "string", "id");
      assert.ok(p.name && typeof p.name === "string", `${p.id} name`);
      assert.ok(p.category && typeof p.category === "string", `${p.id} category`);
      assert.ok(Array.isArray(p.keywords), `${p.id} keywords (search would throw)`);
      assert.ok(Number.isFinite(p.price) && p.price >= 0, `${p.id} price`);
      assert.ok(typeof p.stock === "number" && p.stock >= 0, `${p.id} stock`);
    }
  });

  test("a price of 0 is only used with priceToConfirm", () => {
    for (const p of products.filter((x) => x.price === 0)) {
      assert.equal(p.priceToConfirm, true, `${p.id} would display as Ksh 0`);
    }
  });

  test("bulk pricing, when present, is complete and cheaper than the normal price", () => {
    for (const p of products.filter((x) => x.bulkPrice != null)) {
      assert.ok(p.bulkMinimum > 0, `${p.id} bulkMinimum`);
      assert.ok(p.bulkPrice <= p.price, `${p.id} bulkPrice should not exceed price`);
    }
  });

  test("every referenced image exists on disk", () => {
    for (const p of products) {
      assert.ok(p.image.startsWith("/images/"), `${p.id} image path`);
      const file = path.join(root, "public", p.image);
      assert.ok(fs.existsSync(file), `${p.id}: missing ${p.image}`);
    }
  });
});

describe("data/bundles.json", () => {
  test("bundle ids are unique and use the bundle- prefix the client relies on", () => {
    const ids = bundles.map((b) => b.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.ok(id.startsWith("bundle-"), id);
  });

  test("every bundle item points at a real product with a positive quantity", () => {
    const known = new Set(products.map((p) => p.id));
    for (const b of bundles) {
      assert.ok(b.items.length > 0, `${b.id} has no items`);
      for (const item of b.items) {
        assert.ok(known.has(item.productId), `${b.id} -> unknown product ${item.productId}`);
        assert.ok(item.qty > 0, `${b.id} qty`);
      }
      assert.ok(b.price > 0, `${b.id} price`);
    }
  });

  test("bundle images exist on disk", () => {
    for (const b of bundles) {
      assert.ok(fs.existsSync(path.join(root, "public", b.image)), `${b.id}: missing ${b.image}`);
    }
  });
});
