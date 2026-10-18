import { useEffect, useState, useSyncExternalStore } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { useCart } from "../cart/cartStore";
import { CATEGORY_LIST } from "../lib/categories";
import { CartIcon } from "./icons";

const NAV_BEFORE = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop", end: true },
];
const NAV_AFTER = [
  { to: "/bulk-orders", label: "Bulk Orders" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

function subscribeScroll(cb) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}
const getScrolled = () => window.scrollY > 60;

export default function Header() {
  const { count, openDrawer } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";

  // Only the homepage has a hero behind the navbar to blend into; everywhere
  // else the header is always solid. On the homepage it starts transparent
  // (over the hero image) and turns solid once the user scrolls past it.
  const scrolled = useSyncExternalStore(subscribeScroll, getScrolled, () => false);

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const transparent = isHome && !scrolled;

  return (
    <header className={`site-header ${transparent ? "site-header-transparent" : "site-header-solid"}`}>
      <div className="container row">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <img src="/logo.svg" alt="Fast Frosty Supplies" />
          Fast Frosty Supplies
        </Link>

        <nav className="main-nav">
          {NAV_BEFORE.map((item) => (
            <NavLink key={item.label} to={item.to} end={item.end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              {item.label}
            </NavLink>
          ))}

          <div className="nav-dropdown">
            <Link to="/shop" className="nav-link">Categories</Link>
            <div className="nav-dropdown-menu">
              {CATEGORY_LIST.map((c) => (
                <Link key={c.slug} to={`/shop/${c.slug}`}>{c.name}</Link>
              ))}
            </div>
          </div>

          {NAV_AFTER.map((item) => (
            <NavLink key={item.label} to={item.to} end={item.end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <button className="cart-link" onClick={openDrawer} aria-label={count > 0 ? `Open cart, ${count} items` : "Open cart"}>
            <CartIcon size={18} /> Cart
            {count > 0 && <span className="cart-badge">{count}</span>}
          </button>
          <button className="menu-toggle" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={menuOpen}>
            <span /><span /><span />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="mobile-nav">
          {NAV_BEFORE.map((item) => (
            <NavLink key={item.label} to={item.to} end={item.end} onClick={() => setMenuOpen(false)}>
              {item.label}
            </NavLink>
          ))}
          <span className="mobile-nav-heading">Categories</span>
          {CATEGORY_LIST.map((c) => (
            <NavLink key={c.slug} to={`/shop/${c.slug}`} className="mobile-nav-subitem" onClick={() => setMenuOpen(false)}>
              {c.name}
            </NavLink>
          ))}
          {NAV_AFTER.map((item) => (
            <NavLink key={item.label} to={item.to} end={item.end} onClick={() => setMenuOpen(false)}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
