import { Link } from "react-router-dom";
import { imageUrl, fmt, onSale, priceOf } from "../api";
import { useCart } from "../cart/CartContext";

export default function ProductCard({ product }) {
  const { cart, addToCart, setQty, removeFromCart } = useCart();
  const qty = cart[product.id] || 0;
  const inStock = product.stock > 0;

  return (
    <div className="card">
      <Link to={`/product/${product.id}`} className="card-thumb" style={{ backgroundImage: `url(${imageUrl(product.image)})` }} aria-label={product.name} />
      <div className="card-body">
        <Link to={`/product/${product.id}`}>
          <div className="card-name">{product.name}</div>
        </Link>
        <div className="card-note">{product.note}</div>
        <div className="card-price-row">
          <div>
            {onSale(product) && <span className="price-old">{fmt(product.price)}</span>}
            <span className="price">{fmt(priceOf(product))}</span>
          </div>
          {!inStock ? (
            <span className="out-of-stock">Out of stock</span>
          ) : qty === 0 ? (
            <button className="btn btn-sm" onClick={() => addToCart(product.id, 1, product.stock)}>Add</button>
          ) : (
            <div className="stepper">
              <button onClick={() => (qty === 1 ? removeFromCart(product.id) : setQty(product.id, qty - 1))} aria-label="Decrease">−</button>
              <span>{qty}</span>
              <button onClick={() => addToCart(product.id, 1, product.stock)} aria-label="Increase">+</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
