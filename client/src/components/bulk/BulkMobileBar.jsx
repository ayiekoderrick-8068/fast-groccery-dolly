import { useState } from "react";
import { fmt } from "../../api";
import BulkSummaryPanel from "./BulkSummaryPanel";

export default function BulkMobileBar({ items, totals, budget, onRemove, onContinue }) {
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;

  return (
    <>
      <button className="bulk-mobile-bar" onClick={() => setOpen(true)}>
        View Order • {totals.itemCount} item{totals.itemCount === 1 ? "" : "s"} • {fmt(totals.knownTotal)}
      </button>

      {open && (
        <>
          <div className="drawer-overlay" onClick={() => setOpen(false)} />
          <div className="bulk-bottom-sheet">
            <div className="drawer-header">
              <h2>Your Bulk Order</h2>
              <button className="drawer-close" onClick={() => setOpen(false)} aria-label="Close">×</button>
            </div>
            <div className="bulk-bottom-sheet-body">
              <BulkSummaryPanel
                items={items}
                totals={totals}
                budget={budget}
                onRemove={onRemove}
                onContinue={() => { setOpen(false); onContinue(); }}
                continueLabel="Continue to Details"
              />
            </div>
          </div>
        </>
      )}
    </>
  );
}
