import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { CATEGORY_LIST } from "../lib/categories";
import { SORT_OPTIONS } from "../lib/sortOptions";
import ProductCard from "../components/ProductCard";
import CategoryCard from "../components/CategoryCard";
import WholesaleSection from "../components/WholesaleSection";

export default function Shop() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [categories, setCategories] = useState(["All"]);
  const [activeCategory, setActiveCategory] = useState(searchParams.get("category") || "All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("popular");
  const [products, setProducts] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {});
    api.bundles().then(setBundles).catch(() => {});
  }, []);

  // Arriving from a landing-page link like /shop#wholesale or /shop#bundles.
  useEffect(() => {
    if (!location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 200);
  }, [location.hash, loading]);

  useEffect(() => {
    setLoading(true);
    const params = { sort };
    if (activeCategory !== "All") params.category = activeCategory;
    if (search.trim()) params.search = search.trim();
    api.products(params).then((list) => {
      setProducts(list);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [activeCategory, search, sort]);

  const browsingAll = activeCategory === "All" && !search.trim();

  const grouped = useMemo(() => {
    if (!browsingAll) return null;
    const byCategory = {};
    for (const p of products) (byCategory[p.category] ||= []).push(p);
    return categories.filter((c) => c !== "All" && byCategory[c]?.length).map((c) => [c, byCategory[c]]);
  }, [browsingAll, products, categories]);

  const freshPicks = useMemo(() => products.filter((p) => p.featured).slice(0, 8), [products]);
  const popularPicks = useMemo(() => products.filter((p) => p.popular).slice(0, 8), [products]);

  return (
    <div className="container">
      <div className="shop-header">
        <h1>Shop Fresh Food</h1>
        <p>Browse fresh produce, meat, poultry and everyday food essentials.</p>
      </div>

      <div className="category-cards-grid">
        {CATEGORY_LIST.map((c) => <CategoryCard key={c.slug} category={c} />)}
      </div>

      <div className="toolbar">
        <input
          className="search-input"
          placeholder="Search for tomatoes, nyanya, chicken, sukuma..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="tabs-sort-row">
          <div className="tabs">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`tab ${cat === activeCategory ? "active" : ""} ${cat === "Meat & Poultry" ? "tab-meat" : ""}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat === "Meat & Poultry" ? "🥩 " : ""}{cat}
              </button>
            ))}
          </div>
          <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
            {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Loading products…</div>
      ) : browsingAll ? (
        <>
          {freshPicks.length > 0 && (
            <ProductRow title="Today's Fresh Picks" items={freshPicks} showBadges={false} />
          )}
          {popularPicks.length > 0 && (
            <ProductRow title="Popular Products" items={popularPicks} />
          )}
          {bundles.length > 0 && (
            <ProductRow title="Produce Bundles" items={bundles} id="bundles" />
          )}

          {grouped.map(([cat, items]) => (
            <section key={cat} className="category-section">
              <h2 className={`section-title ${cat === "Meat & Poultry" ? "section-title-meat" : ""}`}>{cat}</h2>
              <div className="grid">
                {items.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            </section>
          ))}
        </>
      ) : products.length === 0 ? (
        <div className="empty-state">No products match your search.</div>
      ) : (
        <div className="grid">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}

      <WholesaleSection />
    </div>
  );
}

function ProductRow({ title, items, id, showBadges = true }) {
  return (
    <section className="product-row-section" id={id}>
      <h2 className="section-title">{title}</h2>
      <div className="row-scroll">
        {items.map((p) => (
          <div className="row-scroll-item" key={p.id}>
            <ProductCard product={p} showBadges={showBadges} />
          </div>
        ))}
      </div>
    </section>
  );
}
