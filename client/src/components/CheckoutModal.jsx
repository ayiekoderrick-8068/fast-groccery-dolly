import { useState } from "react";
import ModalLayer from "./ModalLayer";
import { fmt, priceOf, isPriceConfirmed } from "../api";
import { useCart } from "../cart/cartStore";
import { useSettings, whatsappLink } from "../settingsStore";
import { formatQty } from "../lib/product";
import { WhatsAppIcon } from "./CartDrawer";

const STORAGE_CUSTOMER = "ffs_customer_v1";

function loadCustomer() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_CUSTOMER)) || {};
  } catch {
    return {};
  }
}

function isValidPhone(phone) {
  const digits = phone.replace(/[^\d+]/g, "");
  return /^(?:\+254|0)\d{9}$/.test(digits);
}

function formatDate(value) {
  if (!value) return "";
  const today = new Date();
  const [y, m, d] = value.split("-").map(Number);
  const picked = new Date(y, m - 1, d);
  if (picked.toDateString() === today.toDateString()) return "Today";
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  if (picked.toDateString() === tomorrow.toDateString()) return "Tomorrow";
  return picked.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

function formatTime(value) {
  if (!value) return "";
  const [h, m] = value.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}

export default function CheckoutModal({ items, cart, totals, onClose }) {
  const { clearCart } = useCart();
  const { whatsappNumber } = useSettings();
  const saved = loadCustomer();
  const [name, setName] = useState(saved.name || "");
  const [phone, setPhone] = useState(saved.phone || "");
  const [location, setLocation] = useState(saved.location || "");
  const [instructions, setInstructions] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [errors, setErrors] = useState({});
  const [placed, setPlaced] = useState(false);
  const [waUrl, setWaUrl] = useState("");

  function validate() {
    const errs = {};
    if (!name.trim()) errs.name = "Please enter your full name.";
    if (!phone.trim()) errs.phone = "Please enter your phone number.";
    else if (!isValidPhone(phone)) errs.phone = "Enter a valid Kenyan number, e.g. 0712 345 678 or +254 712 345 678.";
    if (location.trim().length < 3) errs.location = "Please tell us where to deliver.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function buildMessage() {
    const L = ["Hello Fast Frosty Supplies 👋", "", "I would like to place an order.", "", "ORDER:", ""];
    items.forEach((it, i) => {
      const q = cart[it.id];
      const line = isPriceConfirmed(it) ? fmt(priceOf(it) * q) : "Price to be confirmed";
      L.push(`${i + 1}. ${it.name} × ${formatQty(it, q)} — ${line}`);
    });
    L.push("");
    L.push("Subtotal: " + fmt(totals.subtotal));
    if (totals.captainFee > 0) L.push("Captain Order fee: " + fmt(totals.captainFee));
    L.push("Delivery: " + (totals.hasFee ? fmt(totals.fee) : "To be confirmed"));
    L.push("Total: " + fmt(totals.total));
    if (totals.unpricedCount > 0) {
      L.push("Items awaiting price confirmation: " + totals.unpricedCount);
    }
    L.push("");
    L.push("CUSTOMER DETAILS:");
    L.push("Name: " + name.trim());
    L.push("Phone: " + phone.trim());
    L.push("Delivery Location: " + location.trim());
    const preferred = [formatDate(date), formatTime(time)].filter(Boolean).join(", ");
    if (preferred) L.push("Preferred Delivery: " + preferred);
    if (instructions.trim()) L.push("Instructions: " + instructions.trim());
    L.push("");
    L.push("Please confirm availability, delivery cost, payment details, and delivery time.");
    L.push("");
    L.push("Thank you.");
    return L.join("\n");
  }

  function submit() {
    if (!validate()) return;
    try {
      localStorage.setItem(STORAGE_CUSTOMER, JSON.stringify({ name, phone, location }));
    } catch { /* ignore */ }
    const url = whatsappLink(whatsappNumber, buildMessage());
    setWaUrl(url);
    setPlaced(true);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function finish() {
    clearCart();
    onClose();
  }

  return (
    <ModalLayer onClose={onClose}>
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Order details" tabIndex={-1}>
        <button className="drawer-close modal-close" onClick={onClose} aria-label="Close">×</button>

        {placed ? (
          <div style={{ padding: "10px 4px" }}>
            <h2>Order ready 🎉</h2>
            <p>We opened WhatsApp with your order pre-filled. Review it and hit send to reach Fast Frosty Supplies.</p>
            <a className="btn btn-whatsapp" href={waUrl} target="_blank" rel="noreferrer">
              <WhatsAppIcon /> Reopen WhatsApp
            </a>
            <div style={{ marginTop: 14 }}>
              <button className="btn btn-ghost" onClick={finish}>Done, back to shopping</button>
            </div>
          </div>
        ) : (
          <>
            <h2>Delivery details</h2>
            <p className="checkout-note">
              You'll review and confirm your order with Fast Frosty Supplies on WhatsApp before payment.
            </p>

            <div className="checkout-summary">
              <div className="checkout-summary-head">
                <span>Your order ({items.length} {items.length === 1 ? "item" : "items"})</span>
                <strong>{fmt(totals.total)}</strong>
              </div>
              <ul>
                {items.map((it) => (
                  <li key={it.id}>
                    <span>{it.name} × {formatQty(it, cart[it.id])}</span>
                    <span>{isPriceConfirmed(it) ? fmt(priceOf(it) * cart[it.id]) : "TBC"}</span>
                  </li>
                ))}
              </ul>
              <div className="checkout-summary-foot">
                {totals.hasFee ? "Includes delivery." : "Delivery fee to be confirmed on WhatsApp."}
                {totals.unpricedCount > 0 && ` ${totals.unpricedCount} item(s) awaiting price.`}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="co-name">Full Name</label>
              <input id="co-name" data-autofocus value={name} onChange={(e) => setName(e.target.value)} autoComplete="name"
                aria-invalid={!!errors.name} aria-describedby={errors.name ? "co-name-err" : undefined} />
              {errors.name && <div className="error" id="co-name-err" role="alert">{errors.name}</div>}
            </div>
            <div className="form-field">
              <label htmlFor="co-phone">Phone Number</label>
              <input id="co-phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0712 345 678"
                aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "co-phone-err" : undefined} />
              {errors.phone && <div className="error" id="co-phone-err" role="alert">{errors.phone}</div>}
            </div>
            <div className="form-field">
              <label htmlFor="co-location">Delivery Location</label>
              <input id="co-location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Elgon View, Eldoret" autoComplete="street-address"
                aria-invalid={!!errors.location} aria-describedby={errors.location ? "co-location-err" : undefined} />
              {errors.location && <div className="error" id="co-location-err" role="alert">{errors.location}</div>}
            </div>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="co-date">Preferred Date (optional)</label>
                <input id="co-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="co-time">Preferred Time (optional)</label>
                <input id="co-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="co-notes">Delivery Instructions (optional)</label>
              <textarea id="co-notes" rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="e.g. Please call when nearby." />
            </div>

            <button className="btn btn-whatsapp btn-block" onClick={submit}>
              <WhatsAppIcon /> Order on WhatsApp
            </button>
          </>
        )}
      </div>
    </div>
    </ModalLayer>
  );
}
