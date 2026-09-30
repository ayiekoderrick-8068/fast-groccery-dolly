import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, imageUrl } from "../api";
import { SORT_OPTIONS } from "../lib/sortOptions";
import ProductCard from "../components/ProductCard";
import KichinjioMeatCard from "../components/KichinjioMeatCard";

// The 5 fixed page sections, in display order. A product's `subCategory`
// (set in server/data/products.json) says which one it belongs in.
const SECTIONS = ["Kichinjio Meat", "Processed & Packaged", "Chicken & Poultry", "Pork", "Eggs"];

// Filter chips are a separate, cross-cutting lens - e.g. Chicken Sausages
// lives in the "Chicken & Poultry" section but still shows up under the
// "Sausages & Smokies" filter. Matched against each product's `filterTag`.
const FILTERS = ["All", "Kichinjio Meat", "Chicken & Poultry", "Sausages & Smokies", "Pork", "Other"];

export default function MeatPoultryPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("popular");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = { category: "Meat & Poultry", sort };
    if (search.trim()) params.search = search.trim();
    api.products(params).then((list) => {
      setProducts(list);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [search, sort]);

  const filtered = useMemo(() => {
    if (filter === "All") return products;
    // A product matches its filterTag (e.g. Pork Sausages -> "Sausages &
    // Smokies") or its section (subCategory) - so Pork Sausages still shows
    // up under the "Pork" filter too, not just "Sausages & Smokies".
    return products.filter((p) => p.filterTag === filter || p.subCategory === filter);
  }, [products, filter]);

  const bySection = useMemo(() => {
    const map = {};
    for (const p of filtered) (map[p.subCategory] ||= []).push(p);
    return map;
  }, [filtered]);

  // Eggs has no dedicated filter chip - it's only shown while browsing "All".
  const visibleSections = filter === "All" ? SECTIONS : SECTIONS.filter((s) => s !== "Eggs");

  return (
    <div>
      <section className="category-banner" style={{ backgroundImage: `url(${imageUrl("/images/slide-meat.jpg")})` }}>
        <div className="category-banner-overlay" />
        <div className="container category-banner-inner">
          <div className="breadcrumb breadcrumb-on-banner">
            <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / Meat & Poultry
          </div>
          <h1>Meat & Poultry</h1>
          <p>Fresh meat and poultry available in convenient quantities.</p>
        </div>
      </section>

      <div className="container">
        <nav className="tabs category-page-nav">
          <Link to="/shop" className="tab">All</Link>
          <Link to="/shop/fruits" className="tab">Fruits</Link>
          <Link to="/shop/vegetables" className="tab">Vegetables</Link>
          <Link to="/shop/meat-poultry" className="tab active">Meat & Poultry</Link>
          <Link to="/shop/roots-tubers" className="tab">Roots & Tubers</Link>
          <Link to="/shop/herbs-greens" className="tab">Herbs & Greens</Link>
        </nav>

        <div className="toolbar">
          <input
            className="search-input"
            placeholder="Search within Meat & Poultry..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="tabs-sort-row">
            <div className="tabs">
              {FILTERS.map((f) => (
                <button key={f} className={`tab ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f}</button>
              ))}
            </div>
            <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
              {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading products…</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">No products match your search.</div>
        ) : (
          visibleSections.map((section) => {
            const items = bySection[section];
            if (!items || items.length === 0) return null;
            return (
              <section key={section} className="category-section">
                <h2 className="section-title section-title-meat">{section}</h2>
                <div className="grid">
                  {items.map((p) => (
                    section === "Kichinjio Meat"
                      ? <KichinjioMeatCard key={p.id} product={p} />
                      : <ProductCard key={p.id} product={p} showBadges={false} />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
