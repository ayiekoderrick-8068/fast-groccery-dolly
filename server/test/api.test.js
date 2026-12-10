const { test, describe, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { startServer } = require("./helpers");

describe("catalogue API (synthetic data)", () => {
  let srv;
  before(async () => { srv = await startServer(); });
  after(async () => { await srv.close(); });

  const json = async (p, init) => {
    const res = await srv.get(p, init);
    return { res, body: await res.json() };
  };
  const ids = (list) => list.map((p) => p.id);

  describe("GET /api/health", () => {
    test("reports ok", async () => {
      const { res, body } = await json("/api/health");
      assert.equal(res.status, 200);
      assert.deepEqual(body, { ok: true });
    });
  });

  describe("GET /api/products", () => {
    test("returns every product with the fields the client relies on", async () => {
      const { res, body } = await json("/api/products");
      assert.equal(res.status, 200);
      assert.match(res.headers.get("content-type"), /application\/json/);
      assert.equal(body.length, 4);
      for (const p of body) {
        assert.equal(typeof p.id, "string");
        assert.equal(typeof p.name, "string");
        assert.equal(typeof p.price, "number");
        assert.equal(typeof p.category, "string");
        assert.ok(Array.isArray(p.keywords));
      }
    });

    test("filters by category", async () => {
      const { body } = await json("/api/products?category=Fruits");
      assert.deepEqual(ids(body).sort(), ["test_apple", "test_banana", "test_mango"]);
    });

    test("category=All is the same as no filter", async () => {
      const { body } = await json("/api/products?category=All");
      assert.equal(body.length, 4);
    });

    test("unknown category yields an empty list, not an error", async () => {
      const { res, body } = await json("/api/products?category=Nope");
      assert.equal(res.status, 200);
      assert.deepEqual(body, []);
    });

    test("filters by featured and popular flags", async () => {
      assert.deepEqual(ids((await json("/api/products?featured=true")).body).sort(), ["test_apple", "test_carrot"]);
      assert.deepEqual(ids((await json("/api/products?popular=true")).body).sort(), ["test_banana", "test_carrot"]);
    });

    test("search matches name, keywords and category, case-insensitively", async () => {
      assert.deepEqual(ids((await json("/api/products?search=APPLE")).body), ["test_apple"]);
      assert.deepEqual(ids((await json("/api/products?search=ndizi")).body), ["test_banana"]);
      assert.deepEqual(ids((await json("/api/products?search=vegetables")).body), ["test_carrot"]);
    });

    test("multi-word search requires every word to match", async () => {
      assert.deepEqual(ids((await json("/api/products?search=sweet+fruit")).body), ["test_mango"]);
      assert.deepEqual((await json("/api/products?search=sweet+carrot")).body, []);
    });

    test("combines category and search", async () => {
      const { body } = await json("/api/products?category=Fruits&search=test");
      assert.equal(body.length, 3);
    });

    test("sorts by price ascending and descending", async () => {
      const asc = (await json("/api/products?sort=price_asc")).body.map((p) => p.price);
      const desc = (await json("/api/products?sort=price_desc")).body.map((p) => p.price);
      assert.deepEqual(asc, [80, 120, 200, 300]);
      assert.deepEqual(desc, [300, 200, 120, 80]);
    });

    test("sorts by name and by newest (reverse insertion order)", async () => {
      assert.deepEqual(ids((await json("/api/products?sort=name_asc")).body),
        ["test_apple", "test_banana", "test_carrot", "test_mango"]);
      assert.deepEqual(ids((await json("/api/products?sort=newest")).body),
        ["test_mango", "test_carrot", "test_banana", "test_apple"]);
    });

    test("popular sort puts popular products first", async () => {
      const list = (await json("/api/products?sort=popular")).body;
      assert.deepEqual(list.slice(0, 2).map((p) => p.popular), [true, true]);
    });

    test("an unrecognised sort value is ignored", async () => {
      const { res, body } = await json("/api/products?sort=bogus");
      assert.equal(res.status, 200);
      assert.deepEqual(ids(body), ["test_apple", "test_banana", "test_carrot", "test_mango"]);
    });

    test("repeated query parameters are rejected with 400, not a server error", async () => {
      const { res, body } = await json("/api/products?search=a&search=b");
      assert.equal(res.status, 400);
      assert.match(body.error, /search/);
    });

    test("object-style query parameters are rejected with 400", async () => {
      const { res } = await json("/api/products?category[x]=1");
      assert.equal(res.status, 400);
    });
  });

  describe("GET /api/products/:id", () => {
    test("returns the matching product", async () => {
      const { res, body } = await json("/api/products/test_carrot");
      assert.equal(res.status, 200);
      assert.equal(body.id, "test_carrot");
      assert.equal(body.price, 80);
    });

    test("returns a JSON 404 for an unknown id", async () => {
      const { res, body } = await json("/api/products/does_not_exist");
      assert.equal(res.status, 404);
      assert.deepEqual(body, { error: "Product not found" });
    });

    test("treats odd ids (encoded characters, traversal attempts) as plain misses", async () => {
      for (const id of ["%20", "..%2F..%2Fetc%2Fpasswd", "%00", "TEST_APPLE"]) {
        const res = await srv.get(`/api/products/${id}`);
        assert.equal(res.status, 404, `id ${id}`);
      }
    });
  });

  describe("GET /api/products/:id/related", () => {
    test("returns same-category products, excluding the product itself, in-stock first", async () => {
      const { res, body } = await json("/api/products/test_banana/related");
      assert.equal(res.status, 200);
      assert.deepEqual(ids(body), ["test_apple", "test_mango"]);
      assert.ok(!ids(body).includes("test_banana"));
    });

    test("returns an empty list when the category has no other products", async () => {
      const { body } = await json("/api/products/test_carrot/related");
      assert.deepEqual(body, []);
    });

    test("404s for an unknown product", async () => {
      const { res, body } = await json("/api/products/nope/related");
      assert.equal(res.status, 404);
      assert.equal(body.error, "Product not found");
    });
  });

  describe("GET /api/categories", () => {
    test("starts with All followed by each distinct category once", async () => {
      const { res, body } = await json("/api/categories");
      assert.equal(res.status, 200);
      assert.deepEqual(body, ["All", "Fruits", "Vegetables"]);
    });
  });

  describe("bundles", () => {
    test("GET /api/bundles lists every bundle", async () => {
      const { res, body } = await json("/api/bundles");
      assert.equal(res.status, 200);
      assert.deepEqual(ids(body), ["bundle-test-basket", "bundle-test-small"]);
    });

    test("GET /api/bundles/:id returns a bundle with its items", async () => {
      const { res, body } = await json("/api/bundles/bundle-test-basket");
      assert.equal(res.status, 200);
      assert.equal(body.price, 500);
      assert.deepEqual(body.items, [
        { productId: "test_apple", qty: 1 },
        { productId: "test_carrot", qty: 2 },
      ]);
    });

    test("GET /api/bundles/:id 404s for an unknown bundle", async () => {
      const { res, body } = await json("/api/bundles/bundle-missing");
      assert.equal(res.status, 404);
      assert.deepEqual(body, { error: "Bundle not found" });
    });
  });

  describe("GET /api/settings", () => {
    test("exposes the configured contact numbers and fees", async () => {
      const { res, body } = await json("/api/settings");
      assert.equal(res.status, 200);
      assert.deepEqual(body, {
        whatsappNumber: "254700000001",
        wholesaleWhatsappNumber: "254700000002",
        deliveryFee: null,
        captainOrderFee: 100,
        openHour: 8,
        closeHour: 20,
      });
    });
  });

  describe("unknown routes and static files", () => {
    test("unknown /api routes return a JSON 404", async () => {
      const res = await srv.get("/api/unknown");
      assert.equal(res.status, 404);
      assert.match(res.headers.get("content-type"), /application\/json/);
      assert.deepEqual(await res.json(), { error: "Not found" });
    });

    test("non-GET methods on the read-only API are not routed", async () => {
      const res = await srv.get("/api/products", { method: "DELETE" });
      assert.equal(res.status, 404);
    });

    test("serves product images from /images", async () => {
      const res = await srv.get("/images/test_apple.png");
      assert.equal(res.status, 200);
      assert.equal(res.headers.get("content-type"), "image/png");
    });

    test("a missing image is a 404", async () => {
      const res = await srv.get("/images/missing.png");
      assert.equal(res.status, 404);
    });

    test("does not advertise the framework", async () => {
      const res = await srv.get("/api/health");
      assert.equal(res.headers.get("x-powered-by"), null);
    });
  });
});
