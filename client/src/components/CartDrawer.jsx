import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchItem, imageUrl, fmt, priceOf, isPriceConfirmed } from "../api";
import { useCart } from "../cart/cartStore";
import { useSettings } from "../settingsStore";
import { isBundle, stockStatus } from "../lib/product";
import { CartIcon, TrashIcon, ArrowLeftIcon, InfoIcon, BoxIcon, ReceiptIcon, TruckIcon } from "./icons";
import QtyControl from "./QtyControl";
import CheckoutModal from "./CheckoutModal";
import ModalLayer from "./ModalLayer";

export default function CartDrawer() {
  const { cart, setQty, removeFromCart, isDrawerOpen, closeDrawer, captainOrder, setCaptainOrder } = useCart();
  const { deliveryFee, captainOrderFee } = useSettings();
  const [items, setItems] = useState([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const ids = Object.keys(cart);
  useEffect(() => {
    if (ids.length === 0) { setItems([]); return; }
    Promise.all(ids.map((id) => fetchItem(id).catch(() => null))).then((list) => setItems(list.filter(Boolean)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(ids)]);

  useEffect(() => {
    if (isDrawerOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isDrawerOpen]);

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, it) => sum + (isPriceConfirmed(it) ? priceOf(it) * (cart[it.id] || 0) : 0), 0);
    const unpricedCount = items.filter((it) => !isPriceConfirmed(it)).length;
    const hasFee = deliveryFee != null;
    const fee = hasFee ? deliveryFee : 0;
    // Captain Orders only apply to kichinjio (butchery-counter) meat.
    const captainAvailable = items.some((it) => it.subCategory === "Kichinjio Meat");
    const captainFee = captainAvailable && captainOrder ? captainOrderFee : 0;
    return { subtotal, hasFee, fee, captainAvailable, captainFee, total: subtotal + fee + captainFee, unpricedCount };
  }, [items, cart, deliveryFee, captainOrder, captainOrderFee]);

  const itemCount = items.reduce((n, it) => n + (cart[it.id] || 0), 0);

  if (!isDrawerOpen) return null;

  return (
    <ModalLayer onClose={closeDrawer}>
      <div className="drawer-overlay" onClick={closeDrawer} />
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart" tabIndex={-1}>
        <div className="drawer-header">
          <div className="drawer-header-icon"><CartIcon size={22} /></div>
          <div className="drawer-header-text">
            <h2>Your Cart</h2>
            <p>Review your items before checkout</p>
          </div>
          <button className="drawer-close" onClick={closeDrawer} aria-label="Close cart">×</button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-state">
              Your cart is empty.
              <div style={{ marginTop: 14 }}>
                <button className="btn btn-ghost" onClick={closeDrawer}>Continue Shopping</button>
              </div>
            </div>
          ) : (
            items.map((it) => {
              const q = cart[it.id] || 0;
              const linkTo = isBundle(it) ? `/bundle/${it.id}` : `/product/${it.id}`;
              const stock = stockStatus(it);
              return (
                <div className="drawer-row" key={it.id}>
                  <Link to={linkTo} onClick={closeDrawer} className="drawer-thumb-link">
                    <img className="drawer-thumb" src={imageUrl(it.image)} alt={it.name} />
                  </Link>
                  <div className="drawer-row-info">
                    <Link to={linkTo} onClick={closeDrawer}><div className="drawer-name">{it.name}</div></Link>
                    <div className="drawer-unit-price">
                      {isPriceConfirmed(it) ? `${fmt(priceOf(it))}${it.unit ? ` / ${it.unit}` : ""}` : "Price to be confirmed"}
                    </div>
                    <div className={`stock-status stock-${stock.tone}`}>{stock.label}</div>
                    <QtyControl item={it} qty={q} onChange={(nq) => setQty(it.id, nq)} max={it.stock ?? Infinity} />
                  </div>
                  <div className="drawer-row-right">
                    <div className="drawer-line-total">{isPriceConfirmed(it) ? fmt(priceOf(it) * q) : "—"}</div>
                    <button className="drawer-remove" onClick={() => removeFromCart(it.id)} aria-label={`Remove ${it.name} from cart`}>
                      <TrashIcon size={13} /> Remove
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="totals">
              <div className="line"><span><BoxIcon /> Items</span><span>{itemCount}</span></div>
              <div className="line"><span><ReceiptIcon /> Subtotal</span><span>{fmt(totals.subtotal)}</span></div>
              {totals.captainAvailable && (
                <label className="captain-toggle">
                  <input type="checkbox" checked={captainOrder} onChange={(e) => setCaptainOrder(e.target.checked)} />
                  <span>Captain Order <em>(+{fmt(captainOrderFee)} per order)</em></span>
                </label>
              )}
              {totals.captainFee > 0 && (
                <div className="line"><span>Captain Order fee</span><span>{fmt(totals.captainFee)}</span></div>
              )}
              <div className="line"><span><TruckIcon /> Delivery</span><span>{totals.hasFee ? fmt(totals.fee) : "To be confirmed"}</span></div>
              {totals.unpricedCount > 0 && (
                <div className="line"><span>Awaiting price confirmation</span><span>{totals.unpricedCount}</span></div>
              )}
              <div className="line total-line"><span>Total</span><span>{fmt(totals.total)}</span></div>
            </div>
            <div className="drawer-actions">
              <button className="btn btn-ghost" onClick={closeDrawer}>
                <ArrowLeftIcon /> Continue Shopping
              </button>
              <button className="btn btn-solid" onClick={() => setCheckoutOpen(true)}>
                <WhatsAppIcon /> Order via WhatsApp
              </button>
            </div>
            <div className="drawer-note"><InfoIcon /> Delivery fee will be calculated and confirmed after you place your order.</div>
          </div>
        )}
      </aside>

      {checkoutOpen && (
        <CheckoutModal
          items={items}
          cart={cart}
          totals={totals}
          onClose={() => setCheckoutOpen(false)}
        />
      )}
    </ModalLayer>
  );
}

export function WhatsAppIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path d="M16.04 3C9.37 3 3.98 8.32 3.98 14.9c0 2.3.65 4.45 1.78 6.29L3 29l8.06-2.65a13.1 13.1 0 0 0 4.98.98h.01c6.67 0 12.06-5.32 12.06-11.9C28.1 8.32 22.71 3 16.04 3zm0 21.66h-.01a10.6 10.6 0 0 1-5.4-1.48l-.39-.23-4.79 1.57 1.6-4.62-.25-.4a9.6 9.6 0 0 1-1.53-5.2c0-5.36 4.44-9.72 9.88-9.72 5.44 0 9.87 4.36 9.87 9.72 0 5.36-4.43 9.36-9.98 9.36zm5.42-7.28c-.3-.15-1.76-.86-2.03-.96-.27-.1-.47-.15-.67.15s-.77.96-.94 1.16c-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.46-.88-.78-1.47-1.75-1.65-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37s-1.05 1.02-1.05 2.5 1.07 2.9 1.22 3.1c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35z" />
    </svg>
  );
}
