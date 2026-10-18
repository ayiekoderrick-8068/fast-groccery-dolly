import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, imageUrl } from "../api";
import { useSettings, whatsappLink } from "../settingsStore";
import { PAGES } from "../lib/content";
import { HERO_SLIDES } from "../lib/heroSlides";
import ProductCard from "../components/ProductCard";
import WholesaleSection from "../components/WholesaleSection";
import HeroSlider from "../components/HeroSlider";
import HowItWorks from "../components/HowItWorks";
import Carousel from "../components/Carousel";
import { WhatsAppIcon } from "../components/CartDrawer";

const OFFERS = [
  { title: "Fresh Vegetables", text: "Sukuma wiki, tomatoes, onions, cabbage and other everyday greens.", image: "/images/slide-vegetables.jpg", link: "/shop/vegetables", cta: "Shop vegetables" },
  { title: "Fresh Fruits", text: "Seasonal fruits for your home, office or business.", image: "/images/mangoes.jpg", link: "/shop/fruits", cta: "Shop fruits" },
  { title: "Quality Meat", text: "Beef, chicken, goat meat and more, with clear prices and quantities.", image: "/images/slide-meat.jpg", link: "/shop/meat-poultry", cta: "Shop meat" },
  { title: "Bulk Orders", text: "Flexible food supplies for hotels, restaurants, shops and events.", image: "/images/irish_potatoes.jpg", link: "/bulk-orders", cta: "Build a bulk order" },
];

const BENEFITS = [
  { title: "Fresh Products", text: "We focus on supplying fresh food and quality products." },
  { title: "Easy Ordering", text: "Build your entire order online without complicated checkout steps." },
  { title: "WhatsApp Confirmation", text: "Send your order on WhatsApp and we'll confirm availability, delivery charges, payment and delivery time before it's finalized." },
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
      <HeroSlider slides={HERO_SLIDES} />

      {/* SHOP BY CATEGORY */}
      <section className="container section-block home-categories">
        <h2 className="section-heading">Shop Fresh Groceries</h2>
        <p className="home-category-intro">Fresh produce, quality meat, and everyday essentials for your home or business.</p>
        <div className="offer-grid">
          {OFFERS.map((o) => (
            <div className="offer-card" key={o.title}>
              <img src={imageUrl(o.image)} alt={o.title} className="offer-image" />
              <div className="offer-body">
                <h3>{o.title}</h3>
                <p>{o.text}</p>
                <Link to={o.link} className="btn btn-sm home-category-btn">{o.cta} →</Link>
              </div>
            </div>
          ))}
        </div>
      </section>


      {/* HOW IT WORKS */}
      <HowItWorks />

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
          <Carousel label="Popular this week">
            {featured.map((p) => <div className="carousel-item" key={p.id}><ProductCard product={p} /></div>)}
          </Carousel>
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
