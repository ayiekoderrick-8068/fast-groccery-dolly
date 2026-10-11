import { useState } from "react";
import { imageUrl, fmt, makeWeightVariantId } from "../api";
import { useCart } from "../cart/CartContext";
import { CartIcon } from "./icons";

// The 5 kichinjio (butchery-counter) products are sold by a fixed set of
// weight options rather than a free quantity - one card per product, a
// weight chosen from chips, then a quantity of that weight-portion. Kept
// separate from the standard ProductCard since nothing else in the catalog
// has this "choose one of a few fixed weights" shape.
export default function KichinjioMeatCard({ product }) {
  const { cart, addToCart, setQty } = useCart();
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [qty, setLocalQty] = useState(1);

  const variants = product.weightVariants || [];
  const selected = selectedIndex != null ? variants[selectedIndex] : null;
  const fromPrice = variants.length ? Math.min(...variants.map((v) => v.price)) : product.price;
  const compositeId = selected ? makeWeightVariantId(product.id, selectedIndex) : null;
  const cartQty = compositeId ? cart[compositeId] || 0 : 0;

  function handleAdd() {
    addToCart(compositeId, qty, Infinity);
    setLocalQty(1);
  }

  return (
    <div className="card kichinjio-card">
      <div className="card-thumb-wrap">
        <img className="card-thumb" src={imageUrl(product.image)} alt={product.name} loading="lazy" />
      </div>
      <div className="card-body">
        <div className="card-name">{product.name}</div>
        <div className="stock-status stock-ok">In Stock</div>

        <div className="kichinjio-price">
          {selected ? fmt(selected.price) : <>From {fmt(fromPrice)}</>}
        </div>

        <div className="kichinjio-weights" role="group" aria-label={`Choose weight for ${product.name}`}>
          <span className="kichinjio-weights-label">Choose weight:</span>
          <div className="kichinjio-chip-row">
            {variants.map((v, i) => (
              <button
                key={v.label}
                type="button"
                className={`kichinjio-chip ${selectedIndex === i ? "active" : ""}`}
                aria-pressed={selectedIndex === i}
                onClick={() => setSelectedIndex(i)}
              >
                <span>{v.label}</span>
                <small>{fmt(v.price)}</small>
              </button>
            ))}
          </div>
        </div>

        {selected && (
          <div className="kichinjio-selected" aria-live="polite">
            {selected.label} × {qty} · Total: <strong>{fmt(selected.price * qty)}</strong>
          </div>
        )}

        {cartQty > 0 ? (
          <div className="stepper">
            <button onClick={() => (cartQty === 1 ? setQty(compositeId, 0) : setQty(compositeId, cartQty - 1))}>−</button>
            <span>{cartQty}</span>
            <button onClick={() => setQty(compositeId, cartQty + 1)}>+</button>
          </div>
        ) : (
          <div className="kichinjio-qty-add">
            <div className="stepper">
              <button aria-label="Decrease quantity" onClick={() => setLocalQty((q) => Math.max(1, q - 1))} disabled={!selected}>−</button>
              <span>{qty}</span>
              <button aria-label="Increase quantity" onClick={() => setLocalQty((q) => q + 1)} disabled={!selected}>+</button>
            </div>
            <button className="btn btn-outline" disabled={!selected} onClick={handleAdd}>
              <CartIcon /> Add to Cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
