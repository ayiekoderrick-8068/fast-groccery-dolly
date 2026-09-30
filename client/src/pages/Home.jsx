import { useEffect, useState } from "react";
import { api } from "../api";
import ProductCard from "../components/ProductCard";

export default function Home() {
  const [categories, setCategories] = useState(["All"]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (activeCategory !== "All") params.category = activeCategory;
    if (search.trim()) params.search = search.trim();
    api.products(params).then((list) => {
      setProducts(list);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [activeCategory, search]);

  return (
    <div className="container">
      <div className="toolbar">
        <input
          className="search-input"
          placeholder="Search for tomatoes, mangoes, sukuma..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`tab ${cat === activeCategory ? "active" : ""}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Loading products…</div>
      ) : products.length === 0 ? (
        <div className="empty-state">No products match your search.</div>
      ) : (
        <div className="grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
