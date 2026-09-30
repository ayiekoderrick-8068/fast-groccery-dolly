const CUSTOMER_TYPES = ["Home", "Restaurant", "Hotel", "Shop", "Office", "School", "Caterer", "Institution", "Other"];
const FREQUENCIES = ["One-time", "Weekly", "Every 2 weeks", "Monthly"];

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
          <label>Business / Organization Name</label>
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
          <label>Email</label>
          <input type="email" value={value.email} onChange={(e) => set({ email: e.target.value })} />
        </div>
      </div>

      <div className="form-field">
        <label>Customer Type</label>
        <select value={value.customerType} onChange={(e) => set({ customerType: e.target.value })}>
          {CUSTOMER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="form-field">
        <label>Purchase Order / Reference Number (optional)</label>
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

      <h2 style={{ marginTop: 28 }}>Fulfilment</h2>
      <div className="bulk-toggle-row">
        <button type="button" className={`bulk-toggle ${value.fulfilmentMode === "delivery" ? "active" : ""}`} onClick={() => set({ fulfilmentMode: "delivery" })}>Delivery</button>
        <button type="button" className={`bulk-toggle ${value.fulfilmentMode === "pickup" ? "active" : ""}`} onClick={() => set({ fulfilmentMode: "pickup" })}>Pickup</button>
      </div>

      {value.fulfilmentMode === "delivery" ? (
        <>
          <div className="form-row">
            <div className="form-field">
              <label>Delivery Location *</label>
              <input value={value.location} onChange={(e) => set({ location: e.target.value })} placeholder="e.g. Westlands" />
              {errors.location && <div className="error">{errors.location}</div>}
            </div>
            <div className="form-field">
              <label>Area / Town *</label>
              <input value={value.area} onChange={(e) => set({ area: e.target.value })} placeholder="e.g. Nairobi" />
              {errors.area && <div className="error">{errors.area}</div>}
            </div>
          </div>
          <div className="form-field">
            <label>Building / Business Name</label>
            <input value={value.building} onChange={(e) => set({ building: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Delivery Instructions</label>
            <textarea rows={2} value={value.instructions} onChange={(e) => set({ instructions: e.target.value })} />
          </div>
          <div className="checkout-note">Delivery: To be confirmed based on location and order size.</div>
        </>
      ) : (
        <p className="bulk-pickup-note">Pickup location and collection time will be confirmed through WhatsApp.</p>
      )}

      <div className="form-field" style={{ marginTop: 14 }}>
        <label>Order Timing</label>
        <div className="bulk-toggle-row">
          <button type="button" className={`bulk-toggle ${value.urgency === "today" ? "active" : ""}`} onClick={() => set({ urgency: "today" })}>Today</button>
          <button type="button" className={`bulk-toggle ${value.urgency === "tomorrow" ? "active" : ""}`} onClick={() => set({ urgency: "tomorrow" })}>Tomorrow</button>
          <button type="button" className={`bulk-toggle ${value.urgency === "date" ? "active" : ""}`} onClick={() => set({ urgency: "date" })}>Choose Date</button>
        </div>
      </div>
      <div className="form-row">
        {value.urgency === "date" && (
          <div className="form-field">
            <label>Preferred {value.fulfilmentMode === "delivery" ? "Delivery" : "Pickup"} Date</label>
            <input type="date" value={value.preferredDate} onChange={(e) => set({ preferredDate: e.target.value })} />
          </div>
        )}
        <div className="form-field">
          <label>Preferred Time</label>
          <input type="time" value={value.preferredTime} onChange={(e) => set({ preferredTime: e.target.value })} />
        </div>
      </div>

      <div className="form-row" style={{ marginTop: 8 }}>
        <div className="form-field">
          <label>Order Frequency</label>
          <select value={value.frequency} onChange={(e) => set({ frequency: e.target.value })}>
            {FREQUENCIES.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>
        <div className="form-field">
          <label>My Budget (optional)</label>
          <input type="number" min="0" value={value.budget} onChange={(e) => set({ budget: e.target.value })} placeholder="e.g. 25000" />
        </div>
      </div>

      <div className="form-field bulk-checkbox-field">
        <label>
          <input type="checkbox" checked={value.allowSubstitutions} onChange={(e) => set({ allowSubstitutions: e.target.checked })} />
          Allow suitable substitutions if an item is unavailable
        </label>
      </div>

      <div className="form-field">
        <label>Additional Notes</label>
        <textarea rows={3} value={value.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="e.g. Please package vegetables separately." />
      </div>
    </div>
  );
}
