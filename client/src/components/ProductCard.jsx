import { useState } from "react";
import { Link } from "react-router-dom";
import { imageUrl, fmt, priceOf, isPriceConfirmed } from "../api";
import { useCart } from "../cart/cartStore";
import { useSettings, whatsappLink } from "../settingsStore";
import { getBadges, stockStatus, qtyStep, unitLabel, isBundle, formatQty } from "../lib/product";
import { CartIcon } from "./icons";
import { WhatsAppIcon } from "./CartDrawer";

// Round to 2dp to dodge float noise from repeated 0.5 additions.
function round(n) {
  return Math.round(n * 100) / 100;
}

export default function ProductCard({ product, showBadges = true }) {
  const { addToCart } = useCart();
  const { whatsappNumber } = useSettings();
  const stock = stockStatus(product);
  const inStock = stock.label !== "Out of Stock";
  const badges = showBadges ? getBadges(product) : [];
  const linkTo = isBundle(product) ? `/bundle/${product.id}` : `/product/${product.id}`;
  const unit = unitLabel(product);
  const step = qtyStep(product);
  const max = product.stock ?? Infinity;
  const priceConfirmed = isPriceConfirmed(product);
  const [qty, setLocalQty] = useState(step);

  function handleAdd() {
    addToCart(product.id, qty, max);
    setLocalQty(step);
  }

  const requestHref = whatsappLink(
    whatsappNumber,
    `Hello Fast Frosty Supplies, I'd like to ask about ${product.name} - what's the current price?`
  );

  return (
    <div className="card product-card">
      <Link to={linkTo} className="card-thumb-wrap" aria-label={product.name}>
        <img className="card-thumb" src={imageUrl(product.image)} alt={product.name} loading="lazy" />
        {badges.length > 0 && (
          <div className="badge-row">
            {badges.map((b) => (
              <span key={b.label} className={`badge badge-${b.tone}`}>{b.label}</span>
            ))}
          </div>
        )}
      </Link>
      <div className="card-body product-card-content">
        <Link to={linkTo}>
          <div className="card-name">{product.name}</div>
        </Link>
        <div className="card-note">
          {priceConfirmed ? (product.cut || product.note || product.description?.split(".")[0]) : "Price to be confirmed"}
        </div>
        <div className={`stock-status stock-${stock.tone}`}>{stock.label}</div>

        <div className="product-card-actions">
          {!inStock ? (
            <span className="out-of-stock-tag">Unavailable</span>
          ) : !priceConfirmed ? (
            <>
              <div className="price-on-request">Price on request</div>
              <a className="btn btn-outline btn-block" href={requestHref} target="_blank" rel="noreferrer">
                <WhatsAppIcon size={16} /> Request on WhatsApp
              </a>
            </>
          ) : (
            <>
              <div className="product-card-price">
                {fmt(priceOf(product))}{unit && <span className="unit-label"> / {unit}</span>}
              </div>
              <div className="product-card-qty">
                <button
                  type="button"
                  onClick={() => setLocalQty((q) => Math.max(step, round(q - step)))}
                  disabled={qty <= step}
                  aria-label={`Decrease quantity of ${product.name}`}
                >
                  −
                </button>
                <span>{formatQty(product, qty)}</span>
                <button
                  type="button"
                  onClick={() => setLocalQty((q) => Math.min(max, round(q + step)))}
                  disabled={qty >= max}
                  aria-label={`Increase quantity of ${product.name}`}
                >
                  +
                </button>
              </div>
              <button className="btn btn-outline btn-block btn-add" onClick={handleAdd}>
                <CartIcon size={16} /> Add to Cart
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
