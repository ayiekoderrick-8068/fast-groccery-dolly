import { useState } from "react";
import { fmt } from "../../api";
import { suggestProducts } from "../../bulk/bulkParse";
import { unitOptionsFor } from "../../bulk/bulkPricing";
import BulkQtyInput from "./BulkQtyInput";

export default function EnterMyList({ items, products, onUpdate, onRemove, onAddBlank, findDuplicateRow }) {
  return (
    <div className="bulk-list-table">
      <div className="bulk-list-head">
        <span>Product</span>
        <span>Quantity</span>
        <span>Unit</span>
        <span>Unit Price</span>
        <span>Line Total</span>
        <span>Status</span>
        <span />
      </div>

      {items.length === 0 && (
        <div className="empty-state" style={{ padding: "24px 0" }}>No items yet - add one below.</div>
      )}

      {items.map((item) => (
        <ListRow
          key={item.id}
          item={item}
          products={products}
          onUpdate={(patch) => onUpdate(item.id, patch)}
          onRemove={() => onRemove(item.id)}
          duplicateOf={findDuplicateRow(item)}
        />
      ))}

      <button className="btn btn-ghost btn-sm" style={{ marginTop: 14 }} onClick={onAddBlank}>+ Add Another Item</button>
    </div>
  );
}

function ListRow({ item, products, onUpdate, onRemove, duplicateOf }) {
  const [nameInput, setNameInput] = useState(item.customName);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestions = suggestProducts(nameInput, products);

  function selectProduct(p) {
    setNameInput(p.name);
    setShowSuggestions(false);
    onUpdate({ productId: p.id, customName: p.name, matchedProduct: p, unit: p.unit });
  }

  function commitTypedName() {
    setShowSuggestions(false);
    if (nameInput.trim() !== item.customName) {
      onUpdate({ customName: nameInput.trim(), productId: item.matchedProduct?.name === nameInput.trim() ? item.productId : null, matchedProduct: item.matchedProduct?.name === nameInput.trim() ? item.matchedProduct : null });
    }
  }

  const unitOptions = unitOptionsFor(item.matchedProduct);

  return (
    <div className="bulk-list-row">
      <div className="bulk-list-cell bulk-list-name-cell">
        <input
          value={nameInput}
          onChange={(e) => { setNameInput(e.target.value); setShowSuggestions(true); }}
          onBlur={() => setTimeout(commitTypedName, 150)}
          placeholder="Product name"
        />
        {showSuggestions && suggestions.length > 0 && (
          <div className="bulk-autocomplete">
            {suggestions.map((p) => (
              <button key={p.id} type="button" onMouseDown={() => selectProduct(p)}>
                {p.name} — {fmt(p.price)}/{p.unit}
              </button>
            ))}
          </div>
        )}
        {item.itemNotes !== undefined && (
          <input
            className="bulk-list-notes"
            placeholder="Preference / note (optional)"
            value={item.itemNotes || ""}
            onChange={(e) => onUpdate({ itemNotes: e.target.value })}
          />
        )}
        {duplicateOf && (
          <div className="bulk-duplicate-hint">
            Already in your order above.{" "}
            <button type="button" className="bulk-linklike" onClick={() => duplicateOf.merge()}>Merge quantities?</button>
          </div>
        )}
      </div>

      <div className="bulk-list-cell" data-label="Quantity">
        <BulkQtyInput value={item.quantity} onChange={(v) => onUpdate({ quantity: v })} />
      </div>

      <div className="bulk-list-cell" data-label="Unit">
        {unitOptions.length > 1 ? (
          <select value={item.unit} onChange={(e) => onUpdate({ unit: e.target.value })}>
            {unitOptions.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        ) : (
          <span>{item.unit}</span>
        )}
      </div>

      <div className="bulk-list-cell" data-label="Unit Price">{item.priceStatus === "known" ? fmt(item.unitPrice) : "—"}</div>
      <div className="bulk-list-cell" data-label="Line Total">{item.priceStatus === "known" ? fmt(item.lineTotal) : "—"}</div>
      <div className="bulk-list-cell" data-label="Status">
        <span className={`bulk-status ${item.priceStatus === "known" ? "bulk-status-matched" : "bulk-status-unmatched"}`}>
          {item.priceStatus === "known" ? "Matched" : "To Confirm"}
        </span>
      </div>
      <div className="bulk-list-cell">
        <button className="bulk-remove" onClick={onRemove} aria-label="Remove item">×</button>
      </div>
    </div>
  );
}
