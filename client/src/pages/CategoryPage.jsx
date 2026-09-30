import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, imageUrl } from "../api";
import { CATEGORY_LIST, categoryBySlug } from "../lib/categories";
import { SORT_OPTIONS } from "../lib/sortOptions";
import ProductCard from "../components/ProductCard";

export default function CategoryPage() {
  const { slug } = useParams();
  const category = categoryBySlug(slug);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("popular");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Reset the in-page filters when navigating from one category page to
  // another (the component instance is reused across /shop/:slug routes).
  useEffect(() => {
    setSearch("");
    setSort("popular");
  }, [slug]);

  useEffect(() => {
    if (!category) return;
    setLoading(true);
    const params = { category: category.name, sort };
    if (search.trim()) params.search = search.trim();
    api.products(params).then((list) => {
      setProducts(list);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [category, search, sort]);

  if (!category) {
    return (
      <div className="container empty-state">
        Category not found. <Link to="/shop">Back to Shop</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Compact category banner - deliberately much shorter than the homepage hero */}
      <section className="category-banner" style={{ backgroundImage: `url(${imageUrl(category.image)})` }}>
        <div className="category-banner-overlay" />
        <div className="container category-banner-inner">
          <div className="breadcrumb breadcrumb-on-banner">
            <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / {category.name}
          </div>
          <h1>{category.name === "Fruits" ? "Fresh Fruits"
            : category.name === "Vegetables" ? "Fresh Vegetables"
            : category.name}</h1>
          <p>{category.pageText}</p>
        </div>
      </section>

      <div className="container">
        {/* Compact category navigation - "All" goes back to the full catalogue */}
        <nav className="tabs category-page-nav">
          <Link to="/shop" className="tab">All</Link>
          {CATEGORY_LIST.map((c) => (
            <Link key={c.slug} to={`/shop/${c.slug}`} className={`tab ${c.slug === slug ? "active" : ""}`}>
              {c.name}
            </Link>
          ))}
        </nav>

        <div className="toolbar">
          <input
            className="search-input"
            placeholder={`Search within ${category.name}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="tabs-sort-row" style={{ justifyContent: "flex-end" }}>
            <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
              {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading products…</div>
        ) : products.length === 0 ? (
          <div className="empty-state">No products match your search in {category.name}.</div>
        ) : (
          <div className="grid">
            {products.map((p) => <ProductCard key={p.id} product={p} showBadges={false} />)}
          </div>
        )}
      </div>
    </div>
  );
}
