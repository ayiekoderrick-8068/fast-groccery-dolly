export default function DuplicateMergeModal({ existingName, onMerge, onAddSeparately, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Duplicate item">
        <button className="drawer-close" onClick={onCancel} aria-label="Close">×</button>
        <h2>Already in your order</h2>
        <p style={{ color: "var(--text2)" }}>
          <strong>{existingName}</strong> already exists in your bulk order. Merge the quantities into one line?
        </p>
        <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
          <button className="btn btn-sm" onClick={onMerge}>Merge quantities</button>
          <button className="btn btn-sm btn-ghost" onClick={onAddSeparately}>Add as separate line</button>
        </div>
      </div>
    </div>
  );
}
