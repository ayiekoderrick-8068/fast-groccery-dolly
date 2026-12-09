import { useEffect, useRef, useState } from "react";
import { api } from "../api";
import { useSettings, whatsappLink } from "../settingsStore";
import { useBulkOrder } from "../bulk/bulkOrderStore";
import { buildBulkWhatsAppMessage, generateOrderReference } from "../bulk/bulkWhatsapp";
import { WhatsAppIcon } from "../components/CartDrawer";
import BuildOrder from "../components/bulk/BuildOrder";
import PasteList from "../components/bulk/PasteList";
import UploadList from "../components/bulk/UploadList";
import BulkSummaryPanel from "../components/bulk/BulkSummaryPanel";
import BulkMobileBar from "../components/bulk/BulkMobileBar";
import BulkCustomerForm from "../components/bulk/BulkCustomerForm";
import BulkDocuments from "../components/bulk/BulkDocuments";

const TABS = [
  { key: "build", label: "Build Order" },
  { key: "paste", label: "Paste List" },
  { key: "upload", label: "Upload List" },
];

const DEFAULT_CUSTOMER = {
  name: "", businessName: "", phone: "", customerType: "Home", poReference: "",
  needsInvoice: false, invoiceBusinessName: "", kraPin: "", invoiceEmail: "",
  fulfilmentMode: "delivery", location: "", uploadedFileName: "",
};

export default function BulkOrders() {
  const { wholesaleWhatsappNumber, whatsappNumber } = useSettings();
  const { items, totals, addItem, addManyItems, updateItem, removeItem, clearOrder, findDuplicate, mergeInto } = useBulkOrder();

  const [products, setProducts] = useState([]);
  const [tab, setTab] = useState("build");
  const [customer, setCustomer] = useState(DEFAULT_CUSTOMER);
  const [errors, setErrors] = useState({});
  const [importNotice, setImportNotice] = useState("");
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [sent, setSent] = useState(null); // { url, reference }
  const detailsRef = useRef(null);

  useEffect(() => {
    api.products({}).then(setProducts).catch(() => {});
  }, []);

  const heroWaHref = whatsappLink(wholesaleWhatsappNumber, "Hello Fast Frosty Supplies, I'd like to enquire about a bulk order.");

  // Used by Paste List / Upload List: matches against existing rows and
  // merges quantities automatically (with a notice) rather than asking the
  // user to confirm every single merge during a bulk import.
  function handleImport(drafts, unsupportedFileName) {
    if (unsupportedFileName) {
      setCustomer((c) => ({ ...c, uploadedFileName: unsupportedFileName }));
      return;
    }
    let mergedCount = 0;
    const toAdd = [];
    for (const draft of drafts) {
      // A repeat within this same import batch is not in the order yet, so it
      // must be merged into the pending draft - mergeInto() only knows about
      // rows already in the order, and would silently drop the quantity.
      const inBatch = toAdd.find((d) => d.productId && d.productId === draft.productId && d.unit === draft.unit);
      const existing = inBatch ? null : findDuplicate(draft);
      if (inBatch) {
        inBatch.quantity = Math.round((inBatch.quantity + draft.quantity) * 100) / 100;
        mergedCount += 1;
      } else if (existing) {
        mergeInto(existing.id, draft.quantity);
        mergedCount += 1;
      } else {
        toAdd.push(draft);
      }
    }
    if (toAdd.length) addManyItems(toAdd);
    setImportNotice(`Imported ${drafts.length} item${drafts.length === 1 ? "" : "s"}${mergedCount ? ` (${mergedCount} merged with existing items)` : ""}.`);
    setTab("build");
    setTimeout(() => setImportNotice(""), 6000);
  }

  // Used by Build Order: flags a row that duplicates an earlier row (same
  // product + unit) so the table can offer a one-click merge.
  function findDuplicateRow(item) {
    const idx = items.findIndex((it) => it.id === item.id);
    for (let i = 0; i < idx; i++) {
      const other = items[i];
      const same = item.productId ? other.productId === item.productId && other.unit === item.unit
        : other.customName.trim().toLowerCase() === item.customName.trim().toLowerCase() && other.unit === item.unit;
      if (same) return { merge: () => { mergeInto(other.id, item.quantity); removeItem(item.id); } };
    }
    return null;
  }

  function addBlankRow() {
    addItem({ productId: null, customName: "", quantity: 1, unit: "kg", matchedProduct: null });
  }

  function scrollToDetails() {
    detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function validate() {
    const errs = {};
    if (!customer.name.trim()) errs.name = "Please enter your full name.";
    if (!customer.phone.trim()) errs.phone = "Please enter your phone number.";
    if (customer.fulfilmentMode === "delivery" && !customer.location.trim()) {
      errs.location = "Please enter a delivery location.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSend() {
    if (items.length === 0) { scrollToDetails(); return; }
    if (!validate()) { scrollToDetails(); return; }

    const reference = generateOrderReference();
    const message = buildBulkWhatsAppMessage({
      reference,
      items,
      totals,
      customer,
      fulfilment: { mode: customer.fulfilmentMode, location: customer.location },
    });
    const url = whatsappLink(wholesaleWhatsappNumber, message);
    setSent({ url, reference });
    window.open(url, "_blank", "noopener,noreferrer");
  }

  if (sent) {
    return (
      <div className="container" style={{ padding: "60px 0", textAlign: "center" }}>
        <h1>Bulk order sent 🎉</h1>
        <p>Reference <strong>{sent.reference}</strong> was opened in WhatsApp. Fast Frosty Supplies will confirm availability, pricing and delivery there.</p>
        <a className="btn btn-whatsapp" href={sent.url} target="_blank" rel="noreferrer"><WhatsAppIcon /> Reopen WhatsApp</a>
        <div style={{ marginTop: 16 }}>
          <button className="btn btn-ghost" onClick={() => { clearOrder(); setSent(null); }}>Start a new bulk order</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Compact hero - not homepage-sized */}
      <section className="bulk-hero">
        <div className="container bulk-hero-inner">
          <h1>Bulk Food Orders Made Simple</h1>
          <p>Build your bulk order, review the estimated total and send it directly to Fast Frosty Supplies through WhatsApp.</p>
          <p className="bulk-hero-sub">For restaurants, hotels, shops, offices, institutions and households buying larger quantities.</p>
          <div className="hero-actions">
            <button className="btn" onClick={() => document.getElementById("bulk-builder")?.scrollIntoView({ behavior: "smooth" })}>Build Bulk Order</button>
            <a className="btn btn-whatsapp" href={heroWaHref} target="_blank" rel="noreferrer"><WhatsAppIcon /> Chat on WhatsApp</a>
          </div>
        </div>
      </section>

      <div className="container" id="bulk-builder">
        <div className="bulk-layout">
          <div className="bulk-main">
            <div className="tabs bulk-mode-tabs">
              {TABS.map((t) => (
                <button key={t.key} className={`tab ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)}>{t.label}</button>
              ))}
            </div>

            {importNotice && <div className="bulk-import-notice">{importNotice}</div>}

            <div className="bulk-tab-panel">
              {tab === "build" && (
                <BuildOrder
                  items={items}
                  products={products}
                  onUpdate={updateItem}
                  onRemove={removeItem}
                  onAddBlank={addBlankRow}
                  findDuplicateRow={findDuplicateRow}
                />
              )}
              {tab === "paste" && <PasteList products={products} onImport={handleImport} />}
              {tab === "upload" && <UploadList products={products} onImport={handleImport} />}
            </div>

            {items.length > 0 && (
              <div style={{ marginTop: 10 }}>
                {!confirmingClear ? (
                  <button className="bulk-linklike" onClick={() => setConfirmingClear(true)}>Clear Order</button>
                ) : (
                  <span className="bulk-clear-confirm">
                    Clear the whole order?{" "}
                    <button className="bulk-linklike" onClick={() => { clearOrder(); setConfirmingClear(false); }}>Yes, clear</button>
                    {" · "}
                    <button className="bulk-linklike" onClick={() => setConfirmingClear(false)}>Cancel</button>
                  </span>
                )}
              </div>
            )}

            <div ref={detailsRef}>
              <BulkCustomerForm value={customer} onChange={setCustomer} errors={errors} />
              <BulkDocuments items={items} totals={totals} customer={customer} whatsappNumber={wholesaleWhatsappNumber || whatsappNumber} />
              <button className="btn btn-whatsapp btn-block" onClick={handleSend}>
                <WhatsAppIcon /> Send Bulk Order on WhatsApp
              </button>
            </div>
          </div>

          <aside className="bulk-sidebar">
            <div className="bulk-sidebar-sticky">
              <BulkSummaryPanel items={items} totals={totals} onRemove={removeItem} onContinue={scrollToDetails} />
            </div>
          </aside>
        </div>
      </div>

      <BulkMobileBar items={items} totals={totals} onRemove={removeItem} onContinue={scrollToDetails} />
    </div>
  );
}
