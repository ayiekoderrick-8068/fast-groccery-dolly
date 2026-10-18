import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { api, fetchItem, imageUrl, fmt, priceOf, isPriceConfirmed } from "../api";
import { useCart } from "../cart/cartStore";
import { getBadges, stockStatus, unitLabel, isBundle } from "../lib/product";
import QtyControl from "../components/QtyControl";
import ProductCard from "../components/ProductCard";

export default function ProductPage() {
  const { id } = useParams();
  // Keyed by id so all page state resets cleanly when navigating between
  // products (e.g. via "related" cards) instead of being reset in an effect.
  return <ProductView key={id} id={id} />;
}

function ProductView({ id }) {
  const navigate = useNavigate();
  const { cart, addToCart, setQty } = useCart();
  const [item, setItem] = useState(null);
  const [related, setRelated] = useState([]);
  const [bundleItems, setBundleItems] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [selectedQty, setSelectedQty] = useState(1);

  const bundle = isBundle(item);

  useEffect(() => {
    let cancelled = false;
    fetchItem(id).then((data) => {
      if (cancelled) return;
      setItem(data);
      setSelectedQty(data.qtyType === "weight" ? 0.5 : 1);
      if (isBundle(data)) {
        Promise.all(data.items.map((x) => api.product(x.productId).then((p) => ({ ...x, product: p })).catch(() => null)))
          .then((list) => { if (!cancelled) setBundleItems(list.filter(Boolean)); });
      } else {
        api.related(data.id).then((r) => { if (!cancelled) setRelated(r); }).catch(() => {});
      }
    }).catch(() => { if (!cancelled) setNotFound(true); });
    window.scrollTo(0, 0);
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    document.title = item ? `${item.name} — Fast Frosty Supplies` : "Fast Frosty Supplies";
    return () => { document.title = "Fast Frosty Supplies"; };
  }, [item]);

  if (notFound) {
    return (
      <div className="container empty-state">
        Not found. <Link to="/">Back to catalogue</Link>
      </div>
    );
  }
  if (!item) return <div className="container empty-state">Loading…</div>;

  const qty = cart[item.id] || 0;
  const stock = stockStatus(item);
  const inStock = stock.label !== "Out of Stock";
  const badges = getBadges(item);
  const unit = unitLabel(item);

  return (
    <div className="container">
      <div className="breadcrumb" style={{ marginTop: 20 }}>
        <Link to="/">Catalogue</Link>
        {!bundle && <> / <Link to={`/?category=${encodeURIComponent(item.category)}`}>{item.category}</Link></>}
        {" "}/ {item.name}
      </div>
      <div className="product-page">
        <div>
          <img className="product-image" src={imageUrl(item.image)} alt={item.name} />
          {badges.length > 0 && (
            <div className="badge-row-static">
              {badges.map((b) => <span key={b.label} className={`badge badge-${b.tone}`}>{b.label}</span>)}
            </div>
          )}
        </div>
        <div>
          <h1 className="product-title">{item.name}</h1>
          {item.cut && <div className="cut-info">{item.cut}</div>}
          <p className="product-desc">{item.description}</p>
          <div className={`stock-status stock-${stock.tone}`} style={{ marginBottom: 6 }}>{stock.label}</div>
          <div className="product-price">
            {isPriceConfirmed(item) ? (
              <>{fmt(priceOf(item))} {unit && <span className="unit-note">/ {unit}</span>}</>
            ) : (
              <span className="price-tbc">Price to be confirmed</span>
            )}
          </div>

          {!inStock ? (
            <span className="out-of-stock-tag">Currently unavailable</span>
          ) : qty === 0 ? (
            <>
              {item.qtyType === "weight" && (
                <div className="weight-presets">
                  {[0.5, 1, 2, 5].map((w) => (
                    <button
                      key={w}
                      className={`preset-btn ${selectedQty === w ? "active" : ""}`}
                      onClick={() => setSelectedQty(w)}
                      disabled={w > (item.stock ?? Infinity)}
                    >
                      {w} kg
                    </button>
                  ))}
                </div>
              )}
              <QtyControl item={item} qty={selectedQty} onChange={setSelectedQty} max={item.stock ?? Infinity} size="lg" />
              <button className="btn" style={{ marginTop: 14 }} onClick={() => addToCart(item.id, selectedQty, item.stock ?? Infinity)}>
                Add to cart
              </button>
            </>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <QtyControl item={item} qty={qty} onChange={(q) => setQty(item.id, q)} max={item.stock ?? Infinity} size="lg" />
              <button className="btn btn-sm" onClick={() => navigate("/")}>Continue shopping</button>
            </div>
          )}
        </div>
      </div>

      {bundle && bundleItems.length > 0 && (
        <>
          <div className="related-title">This bundle includes</div>
          <ul className="bundle-includes">
            {bundleItems.map((x) => (
              <li key={x.productId}>{x.product.name} × {x.qty}{x.product.unit ? ` ${x.product.unit}` : ""}</li>
            ))}
          </ul>
        </>
      )}

      {!bundle && related.length > 0 && (
        <>
          <div className="related-title">You might also need</div>
          <div className="grid">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </>
      )}
    </div>
  );
}
