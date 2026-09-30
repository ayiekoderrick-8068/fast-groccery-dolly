import { Link } from "react-router-dom";
import { imageUrl, fmt, priceOf, isPriceConfirmed } from "../api";
import { useCart } from "../cart/CartContext";
import { getBadges, stockStatus, qtyStep, unitLabel, isBundle } from "../lib/product";
import QtyControl from "./QtyControl";

export default function ProductCard({ product, showBadges = true }) {
  const { cart, addToCart, setQty } = useCart();
  const qty = cart[product.id] || 0;
  const stock = stockStatus(product);
  const inStock = stock.label !== "Out of Stock";
  const badges = showBadges ? getBadges(product) : [];
  const linkTo = isBundle(product) ? `/bundle/${product.id}` : `/product/${product.id}`;
  const unit = unitLabel(product);

  return (
    <div className="card">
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
      <div className="card-body">
        <Link to={linkTo}>
          <div className="card-name">{product.name}</div>
        </Link>
        <div className="card-note">{product.cut || product.note || product.description?.split(".")[0]}</div>
        <div className={`stock-status stock-${stock.tone}`}>{stock.label}</div>
        <div className="card-price-row">
          <div>
            {isPriceConfirmed(product) ? (
              <>
                <span className="price">{fmt(priceOf(product))}</span>
                {unit && <span className="unit-label">/{unit}</span>}
              </>
            ) : (
              <span className="price-tbc">Price to be confirmed</span>
            )}
          </div>
          {!inStock ? (
            <span className="out-of-stock-tag">Unavailable</span>
          ) : qty === 0 ? (
            <button className="btn btn-sm" onClick={() => addToCart(product.id, qtyStep(product), product.stock ?? Infinity)}>
              Add
            </button>
          ) : (
            <QtyControl item={product} qty={qty} onChange={(q) => setQty(product.id, q)} max={product.stock ?? Infinity} />
          )}
        </div>
      </div>
    </div>
  );
}
