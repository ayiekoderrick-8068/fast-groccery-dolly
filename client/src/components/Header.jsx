import { Link } from "react-router-dom";
import { useCart } from "../cart/CartContext";

export default function Header() {
  const { count } = useCart();
  return (
    <header className="site-header">
      <div className="container row">
        <Link to="/" className="brand">
          <img src="/logo.svg" alt="Fast Frosty Supplies" />
          Fast Frosty Supplies
        </Link>
        <Link to="/cart" className="cart-link">
          🛒 Cart
          {count > 0 && <span className="cart-badge">{count}</span>}
        </Link>
      </div>
    </header>
  );
}
