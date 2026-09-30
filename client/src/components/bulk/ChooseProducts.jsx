import { useMemo, useState } from "react";
import { imageUrl, fmt } from "../../api";
import { CATEGORY_LIST } from "../../lib/categories";
import { unitPriceFor } from "../../bulk/bulkPricing";
import BulkQtyInput from "./BulkQtyInput";

export default function ChooseProducts({ products, onAdd }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [qtyById, setQtyById] = useState({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (!q) return true;
      const hay = (p.name + " " + (p.keywords || []).join(" ")).toLowerCase();
      return hay.includes(q);
    });
  }, [products, search, category]);

  function qtyFor(id) {
    return qtyById[id] ?? 1;
  }

  return (
    <div>
      <input
        className="search-input"
        placeholder="Search products to add..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="tabs" style={{ marginTop: 12 }}>
        <button className={`tab ${category === "All" ? "active" : ""}`} onClick={() => setCategory("All")}>All</button>
        {CATEGORY_LIST.map((c) => (
          <button key={c.slug} className={`tab ${category === c.name ? "active" : ""}`} onClick={() => setCategory(c.name)}>{c.name}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">No products match.</div>
      ) : (
        <div className="bulk-pick-grid">
          {filtered.map((p) => {
            const qty = qtyFor(p.id);
            const unitPrice = unitPriceFor(p, p.unit, qty);
            const lineTotal = qty > 0 ? unitPrice * qty : 0;
            return (
              <div className="bulk-pick-card" key={p.id}>
                <img src={imageUrl(p.image)} alt={p.name} className="bulk-pick-image" />
                <div className="bulk-pick-body">
                  <div className="bulk-pick-name">{p.name}</div>
                  <div className="bulk-pick-price">{fmt(p.price)} / {p.unit}</div>
                  <BulkQtyInput value={qty} onChange={(v) => setQtyById((s) => ({ ...s, [p.id]: v }))} />
                  <div className="bulk-pick-total">Line total: <strong>{qty > 0 ? fmt(lineTotal) : "—"}</strong></div>
                  <button
                    className="btn btn-sm"
                    disabled={!qty || qty <= 0}
                    onClick={() => onAdd({
                      productId: p.id,
                      customName: p.name,
                      quantity: qty,
                      unit: p.unit,
                      matchedProduct: p,
                      itemNotes: "",
                    })}
                  >
                    Add to Bulk Order
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
