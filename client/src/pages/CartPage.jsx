import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, imageUrl, fmt, priceOf } from "../api";
import { useCart } from "../cart/CartContext";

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

export default function CartPage() {
  const { cart, setQty, removeFromCart, clearCart } = useCart();
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({ whatsappNumber: "", deliveryFee: null });
  const saved = loadCustomer();
  const [name, setName] = useState(saved.name || "");
  const [phone, setPhone] = useState(saved.phone || "");
  const [location, setLocation] = useState(saved.location || "");
  const [notes, setNotes] = useState("");
  const [payment, setPayment] = useState("Cash on delivery");
  const [errors, setErrors] = useState({});
  const [placed, setPlaced] = useState(false);
  const [waUrl, setWaUrl] = useState("");

  useEffect(() => {
    api.settings().then(setSettings).catch(() => {});
  }, []);

  const ids = Object.keys(cart);
  useEffect(() => {
    if (ids.length === 0) { setProducts([]); return; }
    Promise.all(ids.map((id) => api.product(id).catch(() => null))).then((list) => {
      setProducts(list.filter(Boolean));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(ids)]);

  const totals = useMemo(() => {
    const subtotal = products.reduce((sum, p) => sum + priceOf(p) * (cart[p.id] || 0), 0);
    const hasFee = settings.deliveryFee != null;
    const fee = hasFee ? settings.deliveryFee : 0;
    return { subtotal, hasFee, fee, total: subtotal + fee };
  }, [products, cart, settings]);

  function validate() {
    const errs = {};
    if (!name.trim()) errs.name = "Please enter your name.";
    if (!phone.trim()) errs.phone = "Please enter your phone number.";
    else if (!isValidPhone(phone)) errs.phone = "Enter a valid Kenyan number, e.g. 0712 345 678 or +254 712 345 678.";
    if (location.trim().length < 3) errs.location = "Please tell us where to deliver.";
    if (products.length === 0) errs.cart = "Your cart is empty. Add at least one product to order.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function buildOrderMessage() {
    const lines = ["🛒 NEW GROCERY ORDER", ""];
    lines.push("Customer: " + name);
    lines.push("Phone: " + phone);
    lines.push("Delivery Location: " + location, "");
    lines.push("ORDER:", "");
    products.forEach((p) => {
      const q = cart[p.id];
      lines.push(`- ${p.name} × ${q} — ${fmt(q * priceOf(p)).replace("Ksh", "KSh")}`);
    });
    lines.push("");
    lines.push("Subtotal: " + fmt(totals.subtotal).replace("Ksh", "KSh"));
    lines.push("Delivery: " + (totals.hasFee ? fmt(totals.fee).replace("Ksh", "KSh") : "To be confirmed (based on location)"));
    lines.push((totals.hasFee ? "TOTAL: " : "TOTAL (excluding delivery): ") + fmt(totals.total).replace("Ksh", "KSh"), "");
    lines.push("Payment Method: " + payment, "");
    if (notes.trim()) lines.push("Delivery Instructions:", notes.trim(), "");
    lines.push("Please confirm my order.");
    return lines.join("\n");
  }

  function placeOrder() {
    if (!validate()) return;
    try {
      localStorage.setItem(STORAGE_CUSTOMER, JSON.stringify({ name, phone, location }));
    } catch { /* ignore */ }
    const url = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(buildOrderMessage())}`;
    setWaUrl(url);
    setPlaced(true);
    const w = window.open(url, "_blank");
    if (!w) window.location.href = url;
  }

  function backToShopping() {
    clearCart();
    setPlaced(false);
  }

  if (placed) {
    return (
      <div className="container" style={{ padding: "40px 0" }}>
        <h1>Thanks, {name}! 🎉</h1>
        <p>Your order was opened in WhatsApp. If it didn't open, use the button below.</p>
        <a className="btn" href={waUrl} target="_blank" rel="noreferrer">Reopen WhatsApp order</a>
        <div style={{ marginTop: 20 }}>
          <button className="btn btn-ghost" onClick={backToShopping}>Back to shopping</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "24px 0 60px" }}>
      <h1>Your cart</h1>
      {ids.length === 0 ? (
        <div className="empty-state">
          Your cart is empty. <Link to="/">Browse the catalogue</Link>
        </div>
      ) : (
        <>
          {products.map((p) => {
            const q = cart[p.id] || 0;
            return (
              <div className="cart-row" key={p.id}>
                <Link to={`/product/${p.id}`} className="cart-thumb" style={{ backgroundImage: `url(${imageUrl(p.image)})` }} />
                <div>
                  <Link to={`/product/${p.id}`}><div className="cart-name">{p.name}</div></Link>
                  <div className="stepper" style={{ marginTop: 6 }}>
                    <button onClick={() => (q === 1 ? removeFromCart(p.id) : setQty(p.id, q - 1))}>−</button>
                    <span>{q}</span>
                    <button onClick={() => setQty(p.id, q + 1)} disabled={q >= p.stock}>+</button>
                  </div>
                </div>
                <div className="cart-line-total">{fmt(priceOf(p) * q)}</div>
              </div>
            );
          })}
          {errors.cart && <div className="error">{errors.cart}</div>}

          <div className="totals">
            <div className="line"><span>Subtotal</span><span>{fmt(totals.subtotal)}</span></div>
            <div className="line"><span>Delivery</span><span>{totals.hasFee ? fmt(totals.fee) : "To be confirmed"}</span></div>
            <div className="line" style={{ fontWeight: 800 }}><span>Total</span><span>{fmt(totals.total)}</span></div>
          </div>

          <h2 style={{ marginTop: 32 }}>Delivery details</h2>
          <div className="form-field">
            <label>Full name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} />
            {errors.name && <div className="error">{errors.name}</div>}
          </div>
          <div className="form-field">
            <label>Phone number</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0712 345 678" />
            {errors.phone && <div className="error">{errors.phone}</div>}
          </div>
          <div className="form-field">
            <label>Delivery location</label>
            <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Elgon View, Eldoret" />
            {errors.location && <div className="error">{errors.location}</div>}
          </div>
          <div className="form-field">
            <label>Payment method</label>
            <select value={payment} onChange={(e) => setPayment(e.target.value)} className="ff-input" style={{ width: "100%", padding: 10, borderRadius: 12, border: "1px solid var(--frame)" }}>
              <option>Cash on delivery</option>
              <option>M-Pesa</option>
            </select>
          </div>
          <div className="form-field">
            <label>Delivery instructions (optional)</label>
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <button className="btn" onClick={placeOrder}>Place order on WhatsApp</button>
        </>
      )}
    </div>
  );
}
