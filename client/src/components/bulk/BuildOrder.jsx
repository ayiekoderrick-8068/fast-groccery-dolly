import { useState } from "react";
import { fmt } from "../../api";
import { suggestProducts } from "../../bulk/bulkParse";
import { unitOptionsFor } from "../../bulk/bulkPricing";

// The whole point of this tab is speed: one compact table, no product
// cards, no unit-price column - just what you're ordering, how much, and
// the line total. Typing a name suggests real catalog items; picking one
// fills in the price/unit automatically. Anything not in the catalog is
// still allowed, just marked "Price to be confirmed".
export default function BuildOrder({ items, products, onUpdate, onRemove, onAddBlank, findDuplicateRow }) {
  return (
    <div className="bo-table">
      <div className="bo-head">
        <span>Product</span>
        <span>Qty</span>
        <span>Unit</span>
        <span>Total</span>
        <span />
      </div>

      {items.length === 0 ? (
        <div className="empty-state" style={{ padding: "22px 0" }}>No items yet - add your first one below.</div>
      ) : (
        items.map((item) => (
          <Row
            key={item.id}
            item={item}
            products={products}
            onUpdate={(patch) => onUpdate(item.id, patch)}
            onRemove={() => onRemove(item.id)}
            duplicateOf={findDuplicateRow(item)}
          />
        ))
      )}

      <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={onAddBlank}>+ Add Item</button>
    </div>
  );
}

function Row({ item, products, onUpdate, onRemove, duplicateOf }) {
  const [nameInput, setNameInput] = useState(item.customName);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestions = suggestProducts(nameInput, products);
  const unitOptions = unitOptionsFor(item.matchedProduct);

  function selectProduct(p) {
    setNameInput(p.name);
    setShowSuggestions(false);
    onUpdate({ productId: p.id, customName: p.name, matchedProduct: p, unit: p.unit });
  }

  function commitTypedName() {
    setShowSuggestions(false);
    if (nameInput.trim() === item.customName) return;
    const stillMatches = item.matchedProduct?.name === nameInput.trim();
    onUpdate({ customName: nameInput.trim(), productId: stillMatches ? item.productId : null, matchedProduct: stillMatches ? item.matchedProduct : null });
  }

  function setQty(raw) {
    if (raw === "") { onUpdate({ quantity: "" }); return; }
    const n = Number(raw);
    if (Number.isNaN(n) || n <= 0) return; // reject zero/negative/invalid
    onUpdate({ quantity: n });
  }

  return (
    <div className="bo-row">
      <div className="bo-cell bo-name-cell" data-label="Product">
        <input
          value={nameInput}
          onChange={(e) => { setNameInput(e.target.value); setShowSuggestions(true); }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(commitTypedName, 150)}
          placeholder="Type a product name..."
        />
        {showSuggestions && suggestions.length > 0 && (
          <div className="bo-autocomplete">
            {suggestions.map((p) => (
              <button key={p.id} type="button" onMouseDown={() => selectProduct(p)}>
                {p.name} — {fmt(p.price)}/{p.unit}
              </button>
            ))}
          </div>
        )}
        {duplicateOf && (
          <div className="bulk-duplicate-hint">
            Already added.{" "}
            <button type="button" className="bulk-linklike" onClick={() => duplicateOf.merge()}>Merge?</button>
          </div>
        )}
      </div>

      <div className="bo-cell" data-label="Qty">
        <input type="number" min="0.01" step="0.01" className="bo-qty-input" value={item.quantity} onChange={(e) => setQty(e.target.value)} />
      </div>

      <div className="bo-cell" data-label="Unit">
        {unitOptions.length > 1 ? (
          <select value={item.unit} onChange={(e) => onUpdate({ unit: e.target.value })}>
            {unitOptions.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        ) : (
          <span className="bo-unit-text">{item.unit}</span>
        )}
      </div>

      <div className="bo-cell bo-total-cell" data-label="Total">
        {item.priceStatus === "known" ? fmt(item.lineTotal) : <span className="bo-tbc">Price to be confirmed</span>}
      </div>

      <div className="bo-cell">
        <button className="bulk-remove" onClick={onRemove} aria-label="Remove item">×</button>
      </div>
    </div>
  );
}
