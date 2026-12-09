import { UNIT_OPTIONS } from "./bulkPricing";

// Finds the closest catalog product for a typed/pasted product name.
// Matches on the product's own name and its search keywords (same fields
// the site search already uses), never invents a product.
export function matchProduct(rawName, products) {
  const q = (rawName || "").trim().toLowerCase();
  if (!q) return null;
  // Exact name match first, then a keyword/substring match.
  let hit = products.find((p) => p.name.toLowerCase() === q);
  if (hit) return hit;
  hit = products.find((p) => p.keywords?.some((k) => k.toLowerCase() === q));
  if (hit) return hit;
  hit = products.find((p) => p.name.toLowerCase().includes(q) || q.includes(p.name.toLowerCase()));
  if (hit) return hit;
  hit = products.find((p) => p.keywords?.some((k) => q.includes(k.toLowerCase()) || k.toLowerCase().includes(q)));
  return hit || null;
}

// Up to 6 suggestions for an autocomplete dropdown.
export function suggestProducts(rawName, products, limit = 6) {
  const q = (rawName || "").trim().toLowerCase();
  if (q.length < 2) return [];
  return products
    .filter((p) => p.name.toLowerCase().includes(q) || p.keywords?.some((k) => k.toLowerCase().includes(q)))
    .slice(0, limit);
}

const UNIT_PATTERN = UNIT_OPTIONS.join("|");
// "Tomatoes 20kg", "20 kg tomatoes", "Potatoes 50 kg", "Chicken 10 pieces"
const LINE_PATTERNS = [
  new RegExp(`^(.*?)[\\s,-]+(\\d+(?:\\.\\d+)?)\\s*(${UNIT_PATTERN})\\b\\.?$`, "i"),
  new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*(${UNIT_PATTERN})\\b\\s+(?:of\\s+)?(.*)$`, "i"),
  new RegExp(`^(.*?)[\\s,-]+(\\d+(?:\\.\\d+)?)\\s*$`, "i"), // name + bare number, no unit
];

// Parses one line of a pasted/uploaded shopping list into {name, quantity, unit}.
// Best-effort - free text is inherently ambiguous, so this is intentionally
// forgiving rather than strict, and the result always stays user-editable.
export function parseLine(line) {
  // Strip list markers ("- ", "* ", "• ", "1. ", "1) ") but never a leading
  // quantity: "20 kg tomatoes" and "2.5 kg of potatoes" must keep their number.
  const text = line.replace(/^(?:[-*•]+\s*|\d+[.)]\s+)/, "").trim();
  if (!text) return null;

  let m = text.match(LINE_PATTERNS[0]);
  if (m) return { name: m[1].trim(), quantity: parseFloat(m[2]), unit: m[3].toLowerCase() };

  m = text.match(LINE_PATTERNS[1]);
  if (m) return { name: m[3].trim(), quantity: parseFloat(m[1]), unit: m[2].toLowerCase() };

  m = text.match(LINE_PATTERNS[2]);
  if (m) return { name: m[1].trim(), quantity: parseFloat(m[2]), unit: "" };

  // No quantity found at all - keep the raw text as the name, qty defaults to 1.
  return { name: text, quantity: 1, unit: "" };
}

// A CSV line "Tomatoes, 20, kg".
export function parseCsvLine(line) {
  const cols = line.split(",").map((c) => c.trim()).filter(Boolean);
  if (cols.length < 2) return parseLine(line);
  // "Tomatoes, 20 kg": quantity and unit in the same column.
  const combined = cols.length === 2 && cols[1].match(new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*(${UNIT_PATTERN})$`, "i"));
  if (combined) return { name: cols[0], quantity: parseFloat(combined[1]), unit: combined[2].toLowerCase() };
  const [name, qty, unit] = cols;
  const quantity = parseFloat(qty);
  if (Number.isNaN(quantity)) return parseLine(line);
  return { name, quantity, unit: (unit || "").toLowerCase() };
}

// Turns raw pasted/uploaded text into editable bulk-order item drafts,
// matching against the catalog where possible. Never invents a price.
export function parseListToItems(text, products) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  return lines.map((line, i) => {
    const isCsv = line.includes(",");
    const parsed = isCsv ? parseCsvLine(line) : parseLine(line);
    const matched = matchProduct(parsed.name, products);
    const unit = parsed.unit || matched?.unit || "kg";
    return {
      id: `parsed-${Date.now()}-${i}`,
      productId: matched?.id || null,
      customName: matched ? matched.name : parsed.name,
      quantity: parsed.quantity > 0 ? parsed.quantity : 1,
      unit,
      matchedProduct: matched || null,
      priceStatus: matched ? "known" : "to-confirm",
    };
  });
}
