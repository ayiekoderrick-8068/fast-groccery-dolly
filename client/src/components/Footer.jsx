import { useState } from "react";
import { Link } from "react-router-dom";
import { useSettings, whatsappLink } from "../settingsStore";
import { PAGES, EMAIL, formatPhone } from "../lib/content";
import { WhatsAppIcon } from "./CartDrawer";
import ModalLayer from "./ModalLayer";

const YEAR = new Date().getFullYear();

export default function Footer() {
  const { whatsappNumber } = useSettings();
  const [openPage, setOpenPage] = useState(null);
  const orderHref = whatsappLink(whatsappNumber, "Hello Fast Frosty Supplies, I'd like to place an order.");

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">Fast Frosty Supplies</div>
          <p className="footer-tagline">Fresh vegetables, fruit, meat and everyday food supplies, delivered from Eldoret.</p>
          <div className="footer-social">
            <a href="https://facebook.com" target="_blank" rel="noreferrer">Facebook</a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://tiktok.com" target="_blank" rel="noreferrer">TikTok</a>
          </div>
        </div>

        <div className="footer-col">
          <div className="footer-heading">Navigation</div>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/shop">Categories</Link>
          <Link to="/bulk-orders">Bulk Orders</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div className="footer-col">
          <div className="footer-heading">Help</div>
          <button onClick={() => setOpenPage("howToOrder")}>How to Order</button>
          <button onClick={() => setOpenPage("delivery")}>Delivery Information</button>
          <button onClick={() => setOpenPage("faqs")}>FAQs</button>
          <button onClick={() => setOpenPage("returns")}>Returns / Refunds</button>
        </div>

        <div className="footer-col">
          <div className="footer-heading">Contact</div>
          <a href={orderHref} target="_blank" rel="noreferrer"><WhatsAppIcon size={14} /> WhatsApp</a>
          <span>{formatPhone(whatsappNumber)}</span>
          <span>{EMAIL}</span>
          <button onClick={() => setOpenPage("privacy")}>Privacy Policy</button>
          <button onClick={() => setOpenPage("terms")}>Terms</button>
          <button onClick={() => setOpenPage("photoCredits")}>Photo Credits</button>
        </div>
      </div>
      <div className="footer-bottom">© {YEAR} Fast Frosty Supplies, Eldoret.</div>

      {openPage && (
        <ModalLayer onClose={() => setOpenPage(null)}>
          <div className="modal-overlay" onClick={() => setOpenPage(null)}>
            <div className="modal-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={PAGES[openPage].title} tabIndex={-1}>
              <button className="drawer-close modal-close" onClick={() => setOpenPage(null)} aria-label="Close">×</button>
              <h2>{PAGES[openPage].title}</h2>
              <p style={{ whiteSpace: "pre-line", color: "var(--text2)", lineHeight: 1.6 }}>{PAGES[openPage].body}</p>
            </div>
          </div>
        </ModalLayer>
      )}
    </footer>
  );
}
