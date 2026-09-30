import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { useCart } from "../cart/CartContext";
import { CATEGORY_LIST } from "../lib/categories";

const NAV_BEFORE = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop", end: true },
];
const NAV_AFTER = [
  { to: "/shop#wholesale", label: "Bulk Orders" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Header() {
  const { count, openDrawer } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";

  // Only the homepage has a hero behind the navbar to blend into; everywhere
  // else the header is always solid. On the homepage it starts transparent
  // (over the hero image) and turns solid once the user scrolls past it.
  useEffect(() => {
    if (!isHome) { setScrolled(false); return; }
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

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
          <button className="cart-link" onClick={openDrawer}>
            🛒 Cart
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
