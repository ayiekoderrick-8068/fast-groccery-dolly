const QUICK_QTYS = [0.5, 1, 5, 10, 20, 25, 50];

// Bulk quantities aren't "1, 2, 3" - this offers quick picks plus a free
// numeric field, and refuses zero/negative/invalid values.
export default function BulkQtyInput({ value, onChange, size = "sm" }) {
  function setValid(raw) {
    const n = Number(raw);
    if (raw === "" || Number.isNaN(n)) { onChange(""); return; }
    if (n <= 0) return; // reject zero/negative rather than silently clamping
    onChange(n);
  }

  return (
    <div className={`bulk-qty ${size === "lg" ? "bulk-qty-lg" : ""}`}>
      <div className="bulk-qty-chips">
        {QUICK_QTYS.map((q) => (
          <button
            key={q}
            type="button"
            className={`bulk-qty-chip ${Number(value) === q ? "active" : ""}`}
            onClick={() => onChange(q)}
          >
            {q}
          </button>
        ))}
      </div>
      <input
        type="number"
        min="0.01"
        step="0.01"
        className="bulk-qty-input"
        value={value}
        onChange={(e) => setValid(e.target.value)}
        aria-label="Quantity"
      />
    </div>
  );
}
