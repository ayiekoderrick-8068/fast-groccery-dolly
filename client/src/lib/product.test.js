import { describe, expect, test } from "vitest";
import { isBundle, qtyStep, minQty, formatQty, stockStatus, getBadges, unitLabel } from "./product";

describe("quantity rules", () => {
  test("weight items step by 0.5, everything else by 1", () => {
    expect(qtyStep({ qtyType: "weight" })).toBe(0.5);
    expect(qtyStep({ qtyType: "count" })).toBe(1);
    expect(qtyStep({})).toBe(1);
    expect(qtyStep(undefined)).toBe(1);
    expect(minQty({ qtyType: "weight" })).toBe(0.5);
  });

  test("formatQty appends kg only for per-kg items", () => {
    expect(formatQty({ unit: "kg" }, 1.5)).toBe("1.5 kg");
    expect(formatQty({ unit: "bunch" }, 2)).toBe("2");
    expect(formatQty({ unit: "kg" }, 2)).toBe("2 kg");
  });
});

describe("bundles", () => {
  test("are identified by the bundle- id prefix", () => {
    expect(isBundle({ id: "bundle-weekly" })).toBe(true);
    expect(isBundle({ id: "tomatoes" })).toBe(false);
    expect(isBundle({ id: 5 })).toBe(false);
    expect(isBundle(null)).toBe(false);
  });

  test("are always in stock, have a Bundle badge and no unit label", () => {
    const b = { id: "bundle-x", stock: 0 };
    expect(stockStatus(b)).toEqual({ label: "In Stock", tone: "ok" });
    expect(getBadges(b)).toEqual([{ label: "Bundle", tone: "bundle" }]);
    expect(unitLabel({ ...b, unit: "kg" })).toBeNull();
  });
});

describe("stockStatus", () => {
  test.each([
    [0, "Out of Stock", "bad"],
    [-1, "Out of Stock", "bad"],
    [undefined, "Out of Stock", "bad"],
    [1, "Low Stock", "warn"],
    [8, "Low Stock", "warn"],
    [9, "In Stock", "ok"],
    [500, "In Stock", "ok"],
  ])("stock %s -> %s", (stock, label, tone) => {
    expect(stockStatus({ id: "p", stock })).toEqual({ label, tone });
  });
});

describe("getBadges", () => {
  test("produce shows freshness, local and best-seller badges", () => {
    const labels = getBadges({ id: "p", category: "Vegetables", featured: true, localProduce: true, popular: true }).map((b) => b.label);
    expect(labels).toEqual(["Fresh Today", "Local Produce", "Best Seller"]);
  });

  test("meat shows storage and availability instead of produce badges", () => {
    const labels = getBadges({ id: "p", category: "Meat & Poultry", storage: "Frozen", availableToday: true, featured: true, localProduce: true }).map((b) => b.label);
    expect(labels).toEqual(["Frozen", "Available Today"]);
  });

  test("never shows a Sale badge, even when flagged", () => {
    expect(getBadges({ id: "p", category: "Fruits", sale: true, discountPrice: 10 })).toEqual([]);
  });
});

describe("unitLabel", () => {
  test("returns the unit or null", () => {
    expect(unitLabel({ id: "p", unit: "kg" })).toBe("kg");
    expect(unitLabel({ id: "p" })).toBeNull();
  });
});
