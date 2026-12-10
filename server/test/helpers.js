const path = require("path");
const fs = require("fs");
const os = require("os");
const { createApp } = require("../app");

const FIXTURES = path.join(__dirname, "fixtures");

// A 1x1 transparent PNG, written to a temp dir so the tests never touch the
// real product images.
const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64"
);

function makeImagesDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ffs-images-"));
  fs.writeFileSync(path.join(dir, "test_apple.png"), PNG_1X1);
  return dir;
}

// Starts the app on an ephemeral port with synthetic data and returns a tiny
// fetch wrapper plus a close() function. No fixed ports, nothing shared
// between test files, no network beyond loopback.
async function startServer(overrides = {}) {
  const imagesDir = overrides.imagesDir || makeImagesDir();
  const app = createApp({
    productsPath: path.join(FIXTURES, "products.json"),
    bundlesPath: path.join(FIXTURES, "bundles.json"),
    imagesDir,
    settings: {
      whatsappNumber: "254700000001",
      wholesaleWhatsappNumber: "254700000002",
      deliveryFee: null,
      captainOrderFee: 100,
      openHour: 8,
      closeHour: 20,
    },
    env: {},
    ...overrides,
  });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    base,
    get: (p, init) => fetch(base + p, init),
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

module.exports = { startServer, FIXTURES };
