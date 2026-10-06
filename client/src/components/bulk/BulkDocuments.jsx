import { useEffect, useState } from "react";

const METHODS = ["M-Pesa", "Cash", "Bank transfer"];

// Invoice / receipt actions for the bulk order: preview in a modal, or
// download the PDF. Uses the order totals exactly as already computed.
export default function BulkDocuments({ items, totals, customer, whatsappNumber }) {
  const [method, setMethod] = useState("M-Pesa");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null); // { url, type }
  const [error, setError] = useState("");
  const disabled = items.length === 0 || !customer.name.trim() || !customer.phone.trim();

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);

  async function run(type, mode) {
    setBusy(true); setError("");
    try {
      const { buildDocumentPdf, commitDocNumber, peekDocNumber } = await import("../../bulk/invoicePdf"); // lazy: keeps jsPDF out of the main bundle
      const number = mode === "download" ? commitDocNumber(type) : peekDocNumber(type);
      const doc = await buildDocumentPdf({ type, items, totals, customer, number, paymentMethod: method, whatsappNumber });
      if (mode === "download") doc.save(`${number}.pdf`);
      else setPreview({ type, url: URL.createObjectURL(doc.output("blob")) });
    } catch {
      setError("Sorry, the document could not be generated. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bulk-docs">
      <h3>Invoice &amp; Receipt</h3>
      <p className="bulk-docs-hint">
        {disabled ? "Add items and your name and phone number to create a document." : "Preview or download a PDF copy of this order."}
      </p>
      <label className="bulk-docs-method">
        Payment method
        <select value={method} onChange={(e) => setMethod(e.target.value)}>
          {METHODS.map((m) => <option key={m}>{m}</option>)}
        </select>
      </label>
      <div className="bulk-docs-actions">
        {["invoice", "receipt"].map((type) => (
          <span key={type} className="bulk-docs-group">
            <button className="btn btn-ghost" disabled={disabled || busy} onClick={() => run(type, "preview")}>Preview {type}</button>
            <button className="btn btn-ghost" disabled={disabled || busy} onClick={() => run(type, "download")}>Download {type}</button>
          </span>
        ))}
      </div>
      {error && <p className="bulk-docs-error">{error}</p>}

      {preview && (
        <div className="bulk-docs-modal" onClick={() => setPreview(null)}>
          <div className="bulk-docs-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="bulk-docs-modal-bar">
              <strong>{preview.type === "receipt" ? "Receipt" : "Invoice"} preview</strong>
              <button className="btn btn-ghost" onClick={() => setPreview(null)}>Close</button>
            </div>
            <iframe title="Document preview" src={preview.url} />
          </div>
        </div>
      )}
    </div>
  );
}
