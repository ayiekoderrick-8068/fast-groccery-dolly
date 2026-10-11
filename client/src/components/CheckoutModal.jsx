import { useState } from "react";
import { fmt, priceOf, isPriceConfirmed } from "../api";
import { useCart } from "../cart/CartContext";
import { useSettings, whatsappLink } from "../SettingsContext";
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
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Order details">
        <button className="drawer-close" onClick={onClose} aria-label="Close">×</button>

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

            <div className="form-field">
              <label>Full Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} />
              {errors.name && <div className="error">{errors.name}</div>}
            </div>
            <div className="form-field">
              <label>Phone Number</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0712 345 678" />
              {errors.phone && <div className="error">{errors.phone}</div>}
            </div>
            <div className="form-field">
              <label>Delivery Location</label>
              <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Elgon View, Eldoret" />
              {errors.location && <div className="error">{errors.location}</div>}
            </div>
            <div className="form-row">
              <div className="form-field">
                <label>Preferred Delivery Date</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="form-field">
                <label>Preferred Delivery Time</label>
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
              </div>
            </div>
            <div className="form-field">
              <label>Delivery Instructions (optional)</label>
              <textarea rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="e.g. Please call when nearby." />
            </div>

            <button className="btn btn-whatsapp btn-block" onClick={submit}>
              <WhatsAppIcon /> Order on WhatsApp
            </button>
          </>
        )}
      </div>
    </div>
  );
}
