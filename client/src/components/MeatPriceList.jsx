import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, fmt } from "../api";
import { useSettings } from "../SettingsContext";
import KichinjioMeatCard from "./KichinjioMeatCard";

// Display order of the butchery-counter price list. The prices themselves
// live in server/data/products.json (each product's `weightVariants`) - the
// one place to edit them. This list only controls ordering.
const ORDER = ["matumbo", "kichinjio_beef", "goat_meat", "bones", "steak_fillet", "beef_liver"];

export default function MeatPriceList() {
  const { captainOrderFee } = useSettings();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    api.products({ category: "Meat & Poultry" })
      .then((list) => {
        const picked = ORDER.map((id) => list.find((p) => p.id === id)).filter(Boolean);
        setProducts(picked);
        setStatus("done");
      })
      .catch(() => setStatus("error"));
  }, []);

  return (
    <section className="container section-block meat-price-list" aria-labelledby="meat-prices-heading">
      <h2 className="section-heading" id="meat-prices-heading">Our Meat Selection &amp; Prices</h2>
      <p className="meat-price-intro">Cut fresh to order. Pick a weight, see the price, and add it to your order.</p>

      {status === "loading" && <div className="empty-state" role="status">Loading prices…</div>}
      {status === "error" && <div className="empty-state">Prices are unavailable right now. Please try again shortly or message us on WhatsApp.</div>}
      {status === "done" && products.length === 0 && <div className="empty-state">Our meat price list is being updated. Please check back soon.</div>}
      {status === "done" && products.length > 0 && (
        <div className="grid meat-price-grid">
          {products.map((p) => <KichinjioMeatCard key={p.id} product={p} />)}
        </div>
      )}

      <p className="captain-note">
        <strong>Captain Orders:</strong> an additional <strong>{fmt(captainOrderFee)}</strong> per order, shown separately at checkout.
      </p>
      <div style={{ textAlign: "center", marginTop: 14 }}>
        <Link to="/shop/meat-poultry" className="btn btn-ghost">See All Meat &amp; Poultry</Link>
      </div>
    </section>
  );
}
