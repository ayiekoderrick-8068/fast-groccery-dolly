import { useState } from "react";
import { useSettings, whatsappLink } from "../SettingsContext";
import { WhatsAppIcon } from "./CartDrawer";

const PAGES = {
  about: {
    title: "About Us",
    body: "Fast Frosty Supplies delivers fresh vegetables, fruit, herbs and meat from Eldoret straight to your door. We work directly with local farmers and suppliers to keep produce fresh and prices fair.",
  },
  contact: {
    title: "Contact",
    body: "Message us on WhatsApp any time, or reach us during opening hours (8am – 8pm daily). We usually reply within a few minutes.",
  },
  delivery: {
    title: "Delivery Areas",
    body: "We currently deliver across Eldoret town and surrounding estates. Tell us your location when you order and we'll confirm delivery and cost on WhatsApp.",
  },
  faqs: {
    title: "FAQs",
    body: "How do I order? Add items to your cart and tap \"Order on WhatsApp\" — we confirm availability, cost and delivery time there.\n\nHow do I pay? Cash or M-Pesa on delivery, confirmed with our team on WhatsApp.\n\nCan I change my order? Yes, just message us on WhatsApp before it's dispatched.",
  },
  privacy: {
    title: "Privacy Policy",
    body: "We only use the details you share (name, phone, delivery location) to fulfil your order. We don't sell or share your information with third parties.",
  },
  terms: {
    title: "Terms",
    body: "Orders are confirmed on WhatsApp before dispatch. Prices are subject to change based on market availability, and delivery fees depend on your location.",
  },
  returns: {
    title: "Returns / Refunds",
    body: "Fresh produce or meat that arrives damaged or not as ordered can be reported within 24 hours on WhatsApp for a replacement or refund.",
  },
};

export default function Footer() {
  const { whatsappNumber } = useSettings();
  const [openPage, setOpenPage] = useState(null);
  const orderHref = whatsappLink(whatsappNumber, "Hello Fast Frosty Supplies, I'd like to place an order.");

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">Fast Frosty Supplies</div>
          <p className="footer-tagline">Fresh vegetables, fruit and meat, delivered from Eldoret.</p>
          <div className="footer-social">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">Facebook</a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">Instagram</a>
            <a href="https://tiktok.com" target="_blank" rel="noreferrer" aria-label="TikTok">TikTok</a>
          </div>
        </div>
        <div className="footer-col">
          <div className="footer-heading">Company</div>
          <button onClick={() => setOpenPage("about")}>About Us</button>
          <button onClick={() => setOpenPage("contact")}>Contact</button>
          <button onClick={() => setOpenPage("delivery")}>Delivery Areas</button>
          <button onClick={() => setOpenPage("faqs")}>FAQs</button>
        </div>
        <div className="footer-col">
          <div className="footer-heading">Orders</div>
          <a href={orderHref} target="_blank" rel="noreferrer"><WhatsAppIcon size={14} /> Order via WhatsApp</a>
          <button onClick={() => setOpenPage("privacy")}>Privacy Policy</button>
          <button onClick={() => setOpenPage("terms")}>Terms</button>
          <button onClick={() => setOpenPage("returns")}>Returns / Refunds</button>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} Fast Frosty Supplies, Eldoret.</div>

      {openPage && (
        <div className="modal-overlay" onClick={() => setOpenPage(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <button className="drawer-close" onClick={() => setOpenPage(null)} aria-label="Close">×</button>
            <h2>{PAGES[openPage].title}</h2>
            <p style={{ whiteSpace: "pre-line", color: "var(--text2)", lineHeight: 1.6 }}>{PAGES[openPage].body}</p>
          </div>
        </div>
      )}
    </footer>
  );
}
