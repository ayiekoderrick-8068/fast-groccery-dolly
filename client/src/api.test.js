import { describe, expect, test, vi } from "vitest";
import { api, fetchItem, fmt, priceOf, isPriceConfirmed, imageUrl, makeWeightVariantId } from "./api";
import { installFakeApi } from "./test/fakeApi";
import { PRODUCTS } from "./test/fixtures";
import { whatsappLink } from "./settingsStore";

describe("formatting helpers", () => {
  test("fmt prints Kenyan shilling amounts with thousands separators", () => {
    expect(fmt(0)).toBe("Ksh 0");
    expect(fmt(950)).toBe("Ksh 950");
    expect(fmt(12500)).toBe("Ksh 12,500");
    expect(fmt("300")).toBe("Ksh 300");
  });

  test("priceOf ignores discount fields - the regular price is always charged", () => {
    expect(priceOf({ price: 200, discountPrice: 150, sale: true })).toBe(200);
  });

  test("a priceToConfirm product is never treated as confirmed", () => {
    expect(isPriceConfirmed({ price: 0, priceToConfirm: true })).toBe(false);
    expect(isPriceConfirmed({ price: 100 })).toBe(true);
  });

  test("imageUrl passes paths through and tolerates missing images", () => {
    expect(imageUrl("/images/a.jpg")).toBe("/images/a.jpg");
    expect(imageUrl(undefined)).toBe("");
  });
});

describe("whatsappLink", () => {
  test("builds a wa.me URL with the message URL-encoded", () => {
    const url = whatsappLink("254700000001", "Hello & welcome\nOrder #1");
    expect(url).toBe("https://wa.me/254700000001?text=Hello%20%26%20welcome%0AOrder%20%231");
    expect(new URL(url).searchParams.get("text")).toBe("Hello & welcome\nOrder #1");
  });
});

describe("api client", () => {
  test("requests the documented endpoints and serialises query params", async () => {
    const fetchMock = installFakeApi();
    await api.products({ category: "Fruits", sort: "price_asc" });
    await api.products();
    await api.categories();
    await api.related("tomatoes").catch(() => {});
    const urls = fetchMock.mock.calls.map((c) => c[0]);
    expect(urls).toEqual([
      "/api/products?category=Fruits&sort=price_asc",
      "/api/products",
      "/api/categories",
      "/api/products/tomatoes/related",
    ]);
  });

  test("rejects with a descriptive error when the API answers with a failure status", async () => {
    installFakeApi();
    await expect(api.product("does-not-exist")).rejects.toThrow("/api/products/does-not-exist failed: 404");
  });

  test("propagates network failures", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new TypeError("offline"))));
    await expect(api.settings()).rejects.toThrow("offline");
  });
});

describe("fetchItem", () => {
  test("loads products, bundles and weight variants from the right endpoints", async () => {
    const fetchMock = installFakeApi({
      products: [{ ...PRODUCTS[2], weightVariants: [{ label: "1/2 kg", price: 250 }, { label: "1 kg", price: 480 }] }],
    });
    expect((await fetchItem("bundle-test")).name).toBe("Test Veg Basket");
    expect((await fetchItem("chicken")).name).toBe("Test Chicken");
    const variant = await fetchItem(makeWeightVariantId("chicken", 1));
    expect(fetchMock.mock.calls.map((c) => c[0])).toEqual([
      "/api/bundles/bundle-test",
      "/api/products/chicken",
      "/api/products/chicken",
    ]);
    expect(variant).toMatchObject({
      id: "chicken__w1", name: "Test Chicken — 1 kg", price: 480, unit: "", qtyType: "count", baseProductId: "chicken",
    });
  });

  test("an unknown weight variant is an error, not a silent wrong price", async () => {
    installFakeApi({ products: [{ ...PRODUCTS[2], weightVariants: [{ label: "1 kg", price: 480 }] }] });
    await expect(fetchItem("chicken__w9")).rejects.toThrow(/Unknown weight variant 9/);
  });
});
