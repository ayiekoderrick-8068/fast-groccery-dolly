import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, imageUrl } from "../api";
import { useSettings, whatsappLink } from "../SettingsContext";
import { PAGES } from "../lib/content";
import ProductCard from "../components/ProductCard";
import WholesaleSection from "../components/WholesaleSection";
import { WhatsAppIcon } from "../components/CartDrawer";

const OFFERS = [
  { title: "Fresh Produce", text: "Fresh fruits, vegetables, herbs and everyday kitchen essentials.", image: "/images/tomatoes.jpg", link: "/shop" },
  { title: "Meat & Poultry", text: "Fresh and chilled meat and poultry for homes and businesses.", image: "/images/beef_steak.svg", link: "/shop?category=Meat%20%26%20Poultry" },
  { title: "Bulk Supplies", text: "Flexible quantities for restaurants, hotels, shops and other businesses.", image: "/images/sukuma_wiki.jpg", link: "/shop#wholesale" },
  { title: "Fresh Food Bundles", text: "Convenient food baskets and bundles for households and regular customers.", image: "/images/strawberries.jpg", link: "/shop#bundles" },
];

const STEPS = [
  { n: 1, title: "Browse Products", text: "Explore fresh produce, meat, poultry and other available items." },
  { n: 2, title: "Build Your Order", text: "Add the products and quantities you need to your cart." },
  { n: 3, title: "Send to WhatsApp", text: "Send your complete order to Fast Frosty Supplies through WhatsApp." },
  { n: 4, title: "Confirm & Receive", text: "We confirm availability, delivery details and payment before your order is delivered." },
];

const BENEFITS = [
  { title: "Fresh Products", text: "We focus on supplying fresh food and quality products." },
  { title: "Easy Ordering", text: "Build your entire order online without complicated checkout steps." },
  { title: "WhatsApp Confirmation", text: "Talk directly with us before your order is finalized." },
  { title: "Flexible Quantities", text: "Order for your home, restaurant, shop, hotel or business." },
  { title: "Convenient Delivery", text: "Arrange delivery directly with our team." },
];

const FEATURED_IDS = ["tomatoes", "irish_potatoes", "ripe_banana", "beef_steak", "whole_chicken", "red_onions"];

export default function Landing() {
  const { whatsappNumber } = useSettings();
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    Promise.all(FEATURED_IDS.map((id) => api.product(id).catch(() => null))).then((list) => setFeatured(list.filter(Boolean)));
  }, []);

  const heroWaHref = whatsappLink(whatsappNumber, "Hello Fast Frosty Supplies, I'd like to place an order.");

  return (
    <div>
      {/* HERO */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1>Fresh Food. Easy Ordering. Delivered to You.</h1>
            <p>
              Shop fresh produce, meat, poultry and everyday food supplies from Fast Frosty Supplies.
              Add what you need to your cart and confirm your order directly through WhatsApp.
            </p>
            <div className="hero-actions">
              <Link to="/shop" className="btn">Shop Now</Link>
              <a className="btn btn-whatsapp" href={heroWaHref} target="_blank" rel="noreferrer">
                <WhatsAppIcon /> Order on WhatsApp
              </a>
            </div>
          </div>
          <div className="hero-collage">
            <img src="/images/tomatoes.jpg" alt="Fresh tomatoes" />
            <img src="/images/whole_chicken.svg" alt="Fresh chicken" />
            <img src="/images/watermelons.jpg" alt="Fresh watermelon" />
            <img src="/images/irish_potatoes.jpg" alt="Fresh potatoes" />
          </div>
        </div>
      </section>

      {/* WHAT WE OFFER */}
      <section className="container section-block">
        <h2 className="section-heading">What We Supply</h2>
        <div className="offer-grid">
          {OFFERS.map((o) => (
            <div className="offer-card" key={o.title}>
              <img src={imageUrl(o.image)} alt={o.title} className="offer-image" />
              <div className="offer-body">
                <h3>{o.title}</h3>
                <p>{o.text}</p>
                <Link to={o.link} className="btn btn-sm btn-ghost">Browse Products</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container section-block">
        <h2 className="section-heading">How Fast Frosty Supplies Works</h2>
        <div className="steps-grid">
          {STEPS.map((s) => (
            <div className="step-card" key={s.n}>
              <div className="step-number">{s.n}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="container section-block">
        <h2 className="section-heading">Why Fast Frosty Supplies?</h2>
        <div className="benefits-grid">
          {BENEFITS.map((b) => (
            <div className="benefit-card" key={b.title}>
              <h3>{b.title}</h3>
              <p>{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      {featured.length > 0 && (
        <section className="container section-block">
          <h2 className="section-heading">Popular This Week</h2>
          <div className="grid">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          <div style={{ textAlign: "center", marginTop: 18 }}>
            <Link to="/shop" className="btn btn-ghost">View All Products</Link>
          </div>
        </section>
      )}

      {/* BUSINESS / BULK ORDERS */}
      <div className="container">
        <WholesaleSection
          id="business"
          heading="Need Food Supplies for Your Business?"
          text="Fast Frosty Supplies also supports restaurants, hotels, shops, offices and other businesses that need larger quantities or regular food supplies."
          buttonLabel="Request a Bulk Order"
          message="Hello Fast Frosty Supplies, I would like to enquire about a bulk food supply order for my business."
        />
      </div>

      {/* WHATSAPP ORDERING */}
      <section className="container section-block whatsapp-explainer">
        <h2 className="section-heading">Simple Checkout Through WhatsApp</h2>
        <p>
          Once you have added everything you need, send your order directly to us on WhatsApp.
          We'll confirm product availability, delivery charges, payment details and delivery time with you.
        </p>
        <Link to="/shop" className="btn">Start Shopping</Link>
      </section>

      {/* ABOUT PREVIEW */}
      <section className="container section-block about-preview">
        <h2 className="section-heading">About Fast Frosty Supplies</h2>
        <p>{PAGES.about.body.split("\n\n")[0]}</p>
        <Link to="/about" className="btn btn-ghost">Learn More</Link>
      </section>

      {/* FINAL CTA */}
      <section className="cta-band">
        <div className="container cta-inner">
          <h2>Ready to Order?</h2>
          <p>Browse our fresh food catalog and prepare your order in just a few minutes.</p>
          <div className="hero-actions" style={{ justifyContent: "center" }}>
            <Link to="/shop" className="btn">Shop Products</Link>
            <a className="btn btn-whatsapp" href={heroWaHref} target="_blank" rel="noreferrer">
              <WhatsAppIcon /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
