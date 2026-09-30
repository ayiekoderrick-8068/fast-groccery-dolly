import { fmt } from "../../api";

export default function BulkSummaryPanel({ items, totals, onRemove, onContinue, continueLabel = "Continue" }) {
  return (
    <div className="bulk-summary">
      <h2>Bulk Order Summary</h2>

      {items.length === 0 ? (
        <div className="empty-state" style={{ padding: "20px 0" }}>
          <p><strong>Your bulk order is empty.</strong></p>
          <p style={{ fontSize: 13 }}>Choose products, paste your own list or upload an existing shopping list to get started.</p>
        </div>
      ) : (
        <>
          <div className="bulk-summary-lines">
            {items.map((item) => (
              <div className="bulk-summary-line" key={item.id}>
                <div>
                  <div className="bulk-summary-line-name">{item.customName}</div>
                  <div className="bulk-summary-line-detail">{item.quantity} {item.unit}</div>
                </div>
                <div className="bulk-summary-line-right">
                  <div>{item.priceStatus === "known" ? fmt(item.lineTotal) : "To be confirmed"}</div>
                  {onRemove && <button className="bulk-linklike" onClick={() => onRemove(item.id)}>Remove</button>}
                </div>
              </div>
            ))}
          </div>

          <div className="bulk-summary-metrics">
            <span>{totals.itemCount} item{totals.itemCount === 1 ? "" : "s"}</span>
            {totals.unpricedCount > 0 && <span>{totals.unpricedCount} awaiting confirmation</span>}
          </div>

          <div className="totals bulk-summary-totals">
            <div className="line total-line"><span>Estimated Total</span><span>{fmt(totals.knownTotal)}</span></div>
            {totals.unpricedCount > 0 && (
              <div className="line"><span>Items Requiring Price Confirmation</span><span>{totals.unpricedCount}</span></div>
            )}
          </div>

          {onContinue && <button className="btn btn-block" onClick={onContinue}>{continueLabel}</button>}
        </>
      )}
    </div>
  );
}
