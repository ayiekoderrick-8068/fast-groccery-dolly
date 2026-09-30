const CUSTOMER_TYPES = ["Home", "Restaurant", "Hotel", "Shop", "Office", "School", "Caterer", "Institution", "Other"];

export default function BulkCustomerForm({ value, onChange, errors = {} }) {
  const set = (patch) => onChange({ ...value, ...patch });

  return (
    <div className="bulk-form">
      <h2>Your Details</h2>

      <div className="form-row">
        <div className="form-field">
          <label>Full Name *</label>
          <input value={value.name} onChange={(e) => set({ name: e.target.value })} />
          {errors.name && <div className="error">{errors.name}</div>}
        </div>
        <div className="form-field">
          <label>Business Name</label>
          <input value={value.businessName} onChange={(e) => set({ businessName: e.target.value })} />
        </div>
      </div>

      <div className="form-row">
        <div className="form-field">
          <label>Phone Number *</label>
          <input value={value.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="0712 345 678" />
          {errors.phone && <div className="error">{errors.phone}</div>}
        </div>
        <div className="form-field">
          <label>Customer Type</label>
          <select value={value.customerType} onChange={(e) => set({ customerType: e.target.value })}>
            {CUSTOMER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="form-field">
        <label>PO / Reference Number (optional)</label>
        <input value={value.poReference} onChange={(e) => set({ poReference: e.target.value })} placeholder="e.g. PO-4481" />
      </div>

      <div className="form-field bulk-checkbox-field">
        <label>
          <input type="checkbox" checked={value.needsInvoice} onChange={(e) => set({ needsInvoice: e.target.checked })} />
          I need an invoice
        </label>
      </div>
      {value.needsInvoice && (
        <div className="bulk-subfields">
          <div className="form-field">
            <label>Business Name</label>
            <input value={value.invoiceBusinessName} onChange={(e) => set({ invoiceBusinessName: e.target.value })} />
          </div>
          <div className="form-field">
            <label>KRA PIN</label>
            <input value={value.kraPin} onChange={(e) => set({ kraPin: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Invoice Email</label>
            <input type="email" value={value.invoiceEmail} onChange={(e) => set({ invoiceEmail: e.target.value })} />
          </div>
        </div>
      )}

      <h2 style={{ marginTop: 24 }}>Fulfilment</h2>
      <div className="bulk-toggle-row">
        <button type="button" className={`bulk-toggle ${value.fulfilmentMode === "delivery" ? "active" : ""}`} onClick={() => set({ fulfilmentMode: "delivery" })}>Delivery</button>
        <button type="button" className={`bulk-toggle ${value.fulfilmentMode === "pickup" ? "active" : ""}`} onClick={() => set({ fulfilmentMode: "pickup" })}>Pickup</button>
      </div>

      {value.fulfilmentMode === "delivery" ? (
        <>
          <div className="form-field">
            <label>Delivery Location *</label>
            <input value={value.location} onChange={(e) => set({ location: e.target.value })} placeholder="e.g. Westlands, Nairobi" />
            {errors.location && <div className="error">{errors.location}</div>}
          </div>
          <div className="checkout-note">Delivery: To be confirmed based on location and order size.</div>
        </>
      ) : (
        <p className="bulk-pickup-note">Pickup location and collection time will be confirmed through WhatsApp.</p>
      )}
    </div>
  );
}
