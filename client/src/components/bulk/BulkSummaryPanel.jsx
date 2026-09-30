import { fmt } from "../../api";

export default function BulkSummaryPanel({ items, totals, budget, onRemove, onContinue, continueLabel = "Continue" }) {
  const weight = totals.approxWeightKg;
  const hasBudget = budget !== "" && budget != null && !Number.isNaN(Number(budget));
  const budgetNum = hasBudget ? Number(budget) : null;
  const diff = hasBudget ? budgetNum - totals.knownTotal : null;

  return (
    <div className="bulk-summary">
      <h2>Bulk Order Summary</h2>

      {items.length === 0 ? (
        <div className="empty-state" style={{ padding: "20px 0" }}>
          <p><strong>Your bulk order is empty.</strong></p>
          <p style={{ fontSize: 13 }}>Choose products, enter your own list or upload an existing shopping list to get started.</p>
        </div>
      ) : (
        <>
          <div className="bulk-summary-lines">
            {items.map((item) => (
              <div className="bulk-summary-line" key={item.id}>
                <div>
                  <div className="bulk-summary-line-name">{item.customName}</div>
                  <div className="bulk-summary-line-detail">
                    {item.quantity} {item.unit}{item.priceStatus === "known" ? ` × ${fmt(item.unitPrice)}` : ""}
                  </div>
                </div>
                <div className="bulk-summary-line-right">
                  <div>{item.priceStatus === "known" ? fmt(item.lineTotal) : "Price to be confirmed"}</div>
                  {onRemove && <button className="bulk-linklike" onClick={() => onRemove(item.id)}>Remove</button>}
                </div>
              </div>
            ))}
          </div>

          <div className="bulk-summary-metrics">
            <span>{totals.itemCount} item{totals.itemCount === 1 ? "" : "s"}</span>
            {weight > 0 && <span>Approx. {weight % 1 === 0 ? weight : weight.toFixed(1)} kg</span>}
            {totals.unpricedCount > 0 && <span>{totals.unpricedCount} awaiting confirmation</span>}
          </div>

          <div className="totals bulk-summary-totals">
            <div className="line"><span>Known Items Total</span><span>{fmt(totals.knownTotal)}</span></div>
            {totals.unpricedCount > 0 && (
              <div className="line"><span>Items Requiring Price Confirmation</span><span>{totals.unpricedCount}</span></div>
            )}
            <div className="line total-line"><span>Estimated Total</span><span>{fmt(totals.knownTotal)}</span></div>
            {hasBudget && (
              <div className={`line ${diff < 0 ? "bulk-over-budget" : ""}`}>
                <span>{diff >= 0 ? "Remaining Budget" : "Over Budget"}</span>
                <span>{fmt(Math.abs(diff))}</span>
              </div>
            )}
          </div>

          {onContinue && <button className="btn btn-block" onClick={onContinue}>{continueLabel}</button>}
        </>
      )}
    </div>
  );
}
