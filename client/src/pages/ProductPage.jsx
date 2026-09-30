import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { api, imageUrl, fmt, onSale, priceOf } from "../api";
import { useCart } from "../cart/CartContext";
import ProductCard from "../components/ProductCard";

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cart, addToCart, setQty, removeFromCart } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setProduct(null);
    setNotFound(false);
    api.product(id).then(setProduct).catch(() => setNotFound(true));
    api.related(id).then(setRelated).catch(() => {});
    window.scrollTo(0, 0);
  }, [id]);

  // Per-product <title> so a shared link previews correctly.
  useEffect(() => {
    document.title = product ? `${product.name} — Fast Frosty Supplies` : "Fast Frosty Supplies";
    return () => { document.title = "Fast Frosty Supplies"; };
  }, [product]);

  if (notFound) {
    return (
      <div className="container empty-state">
        Product not found. <Link to="/">Back to catalogue</Link>
      </div>
    );
  }
  if (!product) return <div className="container empty-state">Loading…</div>;

  const qty = cart[product.id] || 0;
  const inStock = product.stock > 0;

  return (
    <div className="container">
      <div className="breadcrumb" style={{ marginTop: 20 }}>
        <Link to="/">Catalogue</Link> / <Link to={`/?category=${encodeURIComponent(product.category)}`}>{product.category}</Link> / {product.name}
      </div>
      <div className="product-page">
        <div className="product-image" style={{ backgroundImage: `url(${imageUrl(product.image)})` }} />
        <div>
          <h1 className="product-title">{product.name}</h1>
          <p className="product-desc">{product.description}</p>
          <div className="product-price">
            {onSale(product) && <span className="price-old">{fmt(product.price)}</span>}
            {fmt(priceOf(product))} <span style={{ fontSize: 14, color: "var(--muted)", fontWeight: 500 }}>/ {product.unit}</span>
          </div>

          {!inStock ? (
            <span className="out-of-stock">Out of stock</span>
          ) : qty === 0 ? (
            <button className="btn" onClick={() => addToCart(product.id, 1, product.stock)}>Add to cart</button>
          ) : (
            <div className="stepper">
              <button onClick={() => (qty === 1 ? removeFromCart(product.id) : setQty(product.id, qty - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => addToCart(product.id, 1, product.stock)}>+</button>
              <button className="btn btn-sm" style={{ marginLeft: 12 }} onClick={() => navigate("/cart")}>Go to cart</button>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <>
          <div className="related-title">You might also need</div>
          <div className="grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
