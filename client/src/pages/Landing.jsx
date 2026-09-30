import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, imageUrl } from "../api";
import { useSettings, whatsappLink } from "../SettingsContext";
import { PAGES } from "../lib/content";
import { HERO_SLIDES } from "../lib/heroSlides";
import ProductCard from "../components/ProductCard";
import WholesaleSection from "../components/WholesaleSection";
import HeroSlider from "../components/HeroSlider";
import { WhatsAppIcon } from "../components/CartDrawer";

const STEP_ICONS = {
  bag: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8h12l1 13H5L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  ),
  cart: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="20" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="18" cy="20" r="1.4" fill="currentColor" stroke="none" />
      <path d="M2 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 2-1.6L21 7H6" />
    </svg>
  ),
  truck: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 7h11v9H2z" />
      <path d="M13 10h4l3 3v3h-7z" />
      <circle cx="7" cy="18.5" r="1.6" />
      <circle cx="17" cy="18.5" r="1.6" />
    </svg>
  ),
  whatsapp: <WhatsAppIcon size={19} />,
};

function StepVisual({ image, alt }) {
  return (
    <div className="step-visual">
      <span className="step-visual-blob" aria-hidden="true" />
      {image ? (
        <img src={image} alt={alt} className="step-visual-img" loading="lazy" />
      ) : (
        <span className="step-visual-phone" aria-hidden="true">
          <span className="step-visual-phone-screen"><WhatsAppIcon size={30} /></span>
          <span className="step-visual-bubble" />
        </span>
      )}
      <span className="step-visual-spark step-visual-spark-1" aria-hidden="true" />
      <span className="step-visual-spark step-visual-spark-2" aria-hidden="true" />
    </div>
  );
}

function StepArrow() {
  return (
    <svg className="step-arrow" width="56" height="24" viewBox="0 0 56 24" fill="none" aria-hidden="true">
      <path d="M2 12h44" stroke="#1B8D67" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
      <path d="M40 5l10 7-10 7" stroke="#1B8D67" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

const OFFERS = [
  { title: "Fresh Produce", text: "Fresh fruits, vegetables, herbs and everyday kitchen essentials.", image: "/images/tomatoes.jpg", link: "/shop" },
  { title: "Meat & Poultry", text: "Fresh and chilled meat and poultry for homes and businesses.", image: "/images/beef_steak.svg", link: "/shop?category=Meat%20%26%20Poultry" },
  { title: "Bulk Supplies", text: "Flexible quantities for restaurants, hotels, shops and other businesses.", image: "/images/sukuma_wiki.jpg", link: "/shop#wholesale" },
  { title: "Fresh Food Bundles", text: "Convenient food baskets and bundles for households and regular customers.", image: "/images/strawberries.jpg", link: "/shop#bundles" },
];

const STEPS = [
  {
    n: 1, icon: "bag", image: "/images/carrots.jpg",
    title: "Browse & Select",
    text: "Explore fresh produce, meat, poultry and other available items.",
  },
  {
    n: 2, icon: "cart", image: "/images/sukuma_wiki.jpg",
    title: "Add to Cart",
    text: "Add the products and quantities you need to your cart.",
  },
  {
    n: 3, icon: "whatsapp", image: null,
    title: "Send via WhatsApp",
    text: "Send your complete order to Fast Frosty Supplies through WhatsApp.",
  },
  {
    n: 4, icon: "truck", image: "/images/slide-bulk.jpg",
    title: "Confirm & Receive",
    text: "We confirm availability, delivery details and payment before your order is delivered.",
  },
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
      <HeroSlider slides={HERO_SLIDES} />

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
      <section className="container section-block how-it-works">
        <div className="section-eyebrow">How It Works</div>
        <h2 className="section-heading">How Fast Frosty Supplies Works</h2>
        <p className="section-subheading">Get fresh food to your door in just a few simple steps</p>
        <div className="steps-row">
          {STEPS.map((s, i) => (
            <Fragment key={s.n}>
              <div className="step-card">
                <div className="step-badges">
                  <span className="step-icon-badge">{STEP_ICONS[s.icon]}</span>
                  <span className="step-number-badge">{s.n}</span>
                </div>
                <StepVisual image={s.image && imageUrl(s.image)} alt={s.title} />
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
              {i < STEPS.length - 1 && <StepArrow />}
            </Fragment>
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
