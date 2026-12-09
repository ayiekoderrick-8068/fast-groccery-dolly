const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const fs = require("fs");
const os = require("os");
const { buildSettings, numberFromEnv } = require("../app");
const { startServer } = require("./helpers");

describe("numberFromEnv", () => {
  test("parses valid numbers", () => {
    assert.equal(numberFromEnv("150", null), 150);
    assert.equal(numberFromEnv("0", 100), 0);
  });
  test("falls back when unset, blank or malformed", () => {
    for (const v of [undefined, null, "", "  ", "abc", "NaN", "-5", "Infinity"]) {
      assert.equal(numberFromEnv(v, 42), 42, `value ${JSON.stringify(v)}`);
    }
  });
});

describe("buildSettings", () => {
  test("uses the public defaults when nothing is configured", () => {
    const s = buildSettings({});
    assert.equal(s.whatsappNumber, "254793810424");
    assert.equal(s.wholesaleWhatsappNumber, s.whatsappNumber);
    assert.equal(s.deliveryFee, null);
    assert.equal(s.captainOrderFee, 100);
  });

  test("reads overrides from the environment", () => {
    const s = buildSettings({
      WHATSAPP_NUMBER: "254711111111",
      WHOLESALE_WHATSAPP_NUMBER: "254722222222",
      DELIVERY_FEE: "250",
      CAPTAIN_ORDER_FEE: "75",
    });
    assert.equal(s.whatsappNumber, "254711111111");
    assert.equal(s.wholesaleWhatsappNumber, "254722222222");
    assert.equal(s.deliveryFee, 250);
    assert.equal(s.captainOrderFee, 75);
  });

  test("wholesale number follows WHATSAPP_NUMBER when not set separately", () => {
    assert.equal(buildSettings({ WHATSAPP_NUMBER: "254711111111" }).wholesaleWhatsappNumber, "254711111111");
  });

  test("a malformed fee never reaches the client as NaN", () => {
    const s = buildSettings({ DELIVERY_FEE: "free", CAPTAIN_ORDER_FEE: "lots" });
    assert.equal(s.deliveryFee, null);
    assert.equal(s.captainOrderFee, 100);
  });
});

describe("CORS_ORIGINS", () => {
  test("allows any origin when unset (original behaviour)", async () => {
    const srv = await startServer({ env: {} });
    try {
      const res = await srv.get("/api/health", { headers: { Origin: "https://anywhere.example" } });
      assert.equal(res.headers.get("access-control-allow-origin"), "*");
    } finally { await srv.close(); }
  });

  test("restricts to the allow-list when set", async () => {
    const srv = await startServer({ env: { CORS_ORIGINS: "https://shop.example, https://www.shop.example" } });
    try {
      const ok = await srv.get("/api/health", { headers: { Origin: "https://shop.example" } });
      assert.equal(ok.headers.get("access-control-allow-origin"), "https://shop.example");
      const denied = await srv.get("/api/health", { headers: { Origin: "https://evil.example" } });
      assert.equal(denied.headers.get("access-control-allow-origin"), null);
      // Requests without an Origin header (curl, health checks) still work.
      assert.equal((await srv.get("/api/health")).status, 200);
    } finally { await srv.close(); }
  });
});

describe("error handling", () => {
  test("a corrupt data file yields a generic JSON 500 without leaking details", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ffs-bad-"));
    const bad = path.join(dir, "products.json");
    fs.writeFileSync(bad, "{ not json");
    const srv = await startServer({ productsPath: bad });
    const realError = console.error;
    console.error = () => {}; // the handler logs; keep test output clean
    try {
      const res = await srv.get("/api/products");
      assert.equal(res.status, 500);
      const body = await res.json();
      assert.deepEqual(body, { error: "Internal server error" });
      assert.ok(!JSON.stringify(body).includes("JSON"));
    } finally {
      console.error = realError;
      await srv.close();
    }
  });
});
