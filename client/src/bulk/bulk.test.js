import { describe, expect, test } from "vitest";
import { PRODUCTS } from "../test/fixtures";
import {
  unitOptionsFor, unitPriceFor, lineTotalFor, approxWeightKg, computeBulkTotals, UNIT_OPTIONS,
} from "./bulkPricing";
import { matchProduct, suggestProducts, parseLine, parseCsvLine, parseListToItems } from "./bulkParse";
import { resolveItem, buildBulkWhatsAppMessage } from "./bulkWhatsapp";

const tomatoes = PRODUCTS[0]; // price 100/kg, bulk 90 from 10 kg, units kg|crate

describe("bulk pricing", () => {
  test("bulk price applies only in the catalogue unit and at/above the minimum", () => {
    expect(unitPriceFor(tomatoes, "kg", 9)).toBe(100);
    expect(unitPriceFor(tomatoes, "kg", 10)).toBe(90);
    expect(unitPriceFor(tomatoes, "kg", "25")).toBe(90);
    expect(unitPriceFor(tomatoes, "crate", 50)).toBe(100);
  });

  test("a product without bulk pricing always uses its normal price", () => {
    expect(unitPriceFor(PRODUCTS[1], "bunch", 1000)).toBe(60);
  });

  test("no product means no invented price", () => {
    expect(unitPriceFor(null, "kg", 5)).toBeNull();
  });

  test("unit options come from altUnits, else the product's own unit, else all units", () => {
    expect(unitOptionsFor(tomatoes)).toEqual(["kg", "crate"]);
    expect(unitOptionsFor(PRODUCTS[1])).toEqual(["bunch"]);
    expect(unitOptionsFor(null)).toBe(UNIT_OPTIONS);
  });

  test("line totals are null until the price is known", () => {
    expect(lineTotalFor({ priceStatus: "known", unitPrice: 90, quantity: "12" })).toBe(1080);
    expect(lineTotalFor({ priceStatus: "to-confirm", unitPrice: null, quantity: 3 })).toBeNull();
  });

  test("approx weight counts only kg and g rows", () => {
    expect(approxWeightKg([
      { quantity: 2, unit: "kg" }, { quantity: 500, unit: "g" }, { quantity: 10, unit: "sack" },
    ])).toBe(2.5);
  });

  test("totals separate known money from unpriced rows", () => {
    const items = [
      resolveItem({ id: "1", quantity: 20, unit: "kg", matchedProduct: tomatoes }),
      resolveItem({ id: "2", quantity: 5, unit: "kg", matchedProduct: null, customName: "Dragon fruit" }),
    ];
    expect(computeBulkTotals(items)).toEqual({ itemCount: 2, knownTotal: 1800, unpricedCount: 1, approxWeightKg: 25 });
  });

  test("empty order totals zero", () => {
    expect(computeBulkTotals([])).toEqual({ itemCount: 0, knownTotal: 0, unpricedCount: 0, approxWeightKg: 0 });
  });
});

describe("matching products", () => {
  test("matches exact name, keyword and partial text; never invents a match", () => {
    expect(matchProduct("test tomatoes", PRODUCTS).id).toBe("tomatoes");
    expect(matchProduct("Nyanya", PRODUCTS).id).toBe("tomatoes");
    expect(matchProduct("fresh kuku pieces", PRODUCTS).id).toBe("chicken");
    expect(matchProduct("dragon fruit", PRODUCTS)).toBeNull();
    expect(matchProduct("   ", PRODUCTS)).toBeNull();
    expect(matchProduct(undefined, PRODUCTS)).toBeNull();
  });

  test("suggestions need 2+ characters and are capped", () => {
    expect(suggestProducts("t", PRODUCTS)).toEqual([]);
    expect(suggestProducts("test", PRODUCTS, 2)).toHaveLength(2);
    expect(suggestProducts("ndizi", PRODUCTS).map((p) => p.id)).toEqual(["bananas"]);
  });
});

describe("parsing pasted lists", () => {
  test.each([
    ["Tomatoes 20kg", { name: "Tomatoes", quantity: 20, unit: "kg" }],
    ["Tomatoes, 20 kg", { name: "Tomatoes", quantity: 20, unit: "kg" }],
    // Regression: a leading quantity used to be stripped like a list bullet.
    ["20 kg tomatoes", { name: "tomatoes", quantity: 20, unit: "kg" }],
    ["2.5 kg of potatoes", { name: "potatoes", quantity: 2.5, unit: "kg" }],
    ["1.5 kg beef", { name: "beef", quantity: 1.5, unit: "kg" }],
    ["2) Rice 3 kg", { name: "Rice", quantity: 3, unit: "kg" }],
    ["• Onions 4 kg", { name: "Onions", quantity: 4, unit: "kg" }],
    ["Chicken 10 pieces", { name: "Chicken", quantity: 10, unit: "pieces" }],
    ["Onions 15", { name: "Onions", quantity: 15, unit: "" }],
    ["1. Cabbages 4 crate", { name: "Cabbages", quantity: 4, unit: "crate" }],
    ["- Spinach", { name: "Spinach", quantity: 1, unit: "" }],
  ])("%s", (line, expected) => {
    expect(parseLine(line)).toEqual(expected);
  });

  test("blank lines parse to nothing", () => {
    expect(parseLine("   ")).toBeNull();
  });

  test("CSV rows are split into name, quantity and unit", () => {
    expect(parseCsvLine("Tomatoes, 20, KG")).toEqual({ name: "Tomatoes", quantity: 20, unit: "kg" });
    // Regression: quantity and unit in one column used to lose the unit.
    expect(parseCsvLine("Tomatoes, 20 kg")).toEqual({ name: "Tomatoes", quantity: 20, unit: "kg" });
    expect(parseCsvLine("Onions, 5 sack")).toEqual({ name: "Onions", quantity: 5, unit: "sack" });
    // Non-numeric quantity falls back to free-text parsing instead of NaN.
    expect(parseCsvLine("Tomatoes, lots").quantity).not.toBeNaN();
  });

  test("a pasted list becomes editable rows, matched against the catalogue", () => {
    const rows = parseListToItems("Tomatoes 20kg\n\nMystery fruit 3 box\nBananas 4", PRODUCTS);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatchObject({ productId: "tomatoes", customName: "Test Tomatoes", quantity: 20, unit: "kg" });
    expect(rows[1]).toMatchObject({ productId: null, customName: "Mystery fruit", unit: "box", priceStatus: "to-confirm" });
    // No unit given: falls back to the matched product's own unit.
    expect(rows[2]).toMatchObject({ productId: "bananas", unit: "bunch", quantity: 4 });
  });
});

describe("bulk WhatsApp message", () => {
  const base = {
    reference: "FFS-BULK-1234",
    customer: {
      name: "Jane Doe", businessName: "", customerType: "Restaurant", phone: "0712345678",
      needsInvoice: false, invoiceBusinessName: "", kraPin: "", invoiceEmail: "", poReference: "", uploadedFileName: "",
    },
    fulfilment: { mode: "delivery", location: "Westlands" },
  };
  const items = [
    resolveItem({ id: "1", customName: "Test Tomatoes", quantity: 12, unit: "kg", matchedProduct: tomatoes }),
    resolveItem({ id: "2", customName: "Dragon fruit", quantity: 2.5, unit: "kg", matchedProduct: null }),
  ];
  const totals = computeBulkTotals(items);

  test("includes reference, customer, priced and unpriced lines, total and delivery location", () => {
    const msg = buildBulkWhatsAppMessage({ ...base, items, totals });
    expect(msg).toContain("BULK ORDER REQUEST");
    expect(msg).toContain("FFS-BULK-1234");
    expect(msg).toContain("Jane Doe\nRestaurant\n0712345678");
    expect(msg).toContain("1. Test Tomatoes\n12 kg × Ksh 90\nKsh 1,080");
    expect(msg).toContain("2. Dragon fruit\n2.5 kg\nPrice to be confirmed");
    expect(msg).toContain("ESTIMATED TOTAL:\nKsh 1,080");
    expect(msg).toContain("ITEMS AWAITING PRICE CONFIRMATION:\n1");
    expect(msg).toContain("FULFILMENT:\nDelivery");
    expect(msg).toContain("Location:\nWestlands");
    expect(msg).toContain("INVOICE REQUIRED:\nNo");
  });

  test("optional sections appear only when filled in", () => {
    const plain = buildBulkWhatsAppMessage({ ...base, items: [items[0]], totals: computeBulkTotals([items[0]]) });
    expect(plain).not.toContain("AWAITING PRICE CONFIRMATION");
    expect(plain).not.toContain("PO / Reference");
    expect(plain).not.toContain("KRA PIN");
    expect(plain).not.toContain("Attached list file");
  });

  test("invoice details, PO number, pickup and uploaded file name are included when provided", () => {
    const msg = buildBulkWhatsAppMessage({
      ...base,
      items: [items[0]],
      totals: computeBulkTotals([items[0]]),
      fulfilment: { mode: "pickup", location: "" },
      customer: {
        ...base.customer, businessName: "Jane's Kitchen", needsInvoice: true, invoiceBusinessName: "Jane Ltd",
        kraPin: "A000000000Z", invoiceEmail: "jane@example.com", poReference: "PO-4481", uploadedFileName: "list.pdf",
      },
    });
    expect(msg).toContain("Jane's Kitchen");
    expect(msg).toContain("FULFILMENT:\nPickup");
    expect(msg).toContain("Pickup location and collection time will be confirmed through WhatsApp.");
    expect(msg).not.toContain("Location:\n");
    expect(msg).toContain("INVOICE REQUIRED:\nYes");
    expect(msg).toContain("Invoice Business Name: Jane Ltd");
    expect(msg).toContain("KRA PIN: A000000000Z");
    expect(msg).toContain("Invoice Email: jane@example.com");
    expect(msg).toContain("PO / Reference:\nPO-4481");
    expect(msg).toContain("list.pdf");
  });
});
