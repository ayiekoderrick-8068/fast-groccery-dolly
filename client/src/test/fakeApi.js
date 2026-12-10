import { vi } from "vitest";
import { PRODUCTS, BUNDLES, SETTINGS } from "./fixtures";

const json = (body, status = 200) =>
  Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) });

// Replaces global fetch with an in-memory version of the backend API that
// serves the synthetic fixtures. Any request that is not a same-origin /api
// call (for example a wa.me link) throws, so a test can never reach the
// network. Returns the fetch mock so tests can assert on requested URLs.
export function installFakeApi({ products = PRODUCTS, bundles = BUNDLES, settings = SETTINGS, failing = [] } = {}) {
  const fetchMock = vi.fn((input) => {
    const url = new URL(String(input), "http://localhost");
    if (url.origin !== "http://localhost" || !url.pathname.startsWith("/api/")) {
      throw new Error(`Unexpected network request in test: ${input}`);
    }
    const path = url.pathname;
    if (failing.some((f) => path.startsWith(f))) return json({ error: "boom" }, 500);

    if (path === "/api/settings") return json(settings);
    if (path === "/api/categories") return json(["All", ...new Set(products.map((p) => p.category))]);
    if (path === "/api/bundles") return json(bundles);
    if (path.startsWith("/api/bundles/")) {
      const b = bundles.find((x) => x.id === path.split("/")[3]);
      return b ? json(b) : json({ error: "Bundle not found" }, 404);
    }
    if (path === "/api/products") {
      let list = [...products];
      const category = url.searchParams.get("category");
      const search = url.searchParams.get("search");
      if (category && category !== "All") list = list.filter((p) => p.category === category);
      if (search) {
        const q = search.toLowerCase();
        list = list.filter((p) => (p.name + " " + p.keywords.join(" ")).toLowerCase().includes(q));
      }
      return json(list);
    }
    if (path.startsWith("/api/products/")) {
      const p = products.find((x) => x.id === path.split("/")[3]);
      return p ? json(p) : json({ error: "Product not found" }, 404);
    }
    return json({ error: "Not found" }, 404);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

// Decodes the URL passed to window.open into the target number and message.
export function lastWhatsAppOrder() {
  const calls = window.open.mock.calls;
  if (calls.length === 0) return null;
  const url = new URL(calls[calls.length - 1][0]);
  return { host: url.host, number: url.pathname.slice(1), text: url.searchParams.get("text") };
}
