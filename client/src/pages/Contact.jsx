import { useSettings, whatsappLink } from "../SettingsContext";
import { EMAIL, formatPhone } from "../lib/content";
import { WhatsAppIcon } from "../components/CartDrawer";

export default function Contact() {
  const { whatsappNumber } = useSettings();
  const href = whatsappLink(whatsappNumber, "Hello Fast Frosty Supplies, I have a question.");

  return (
    <div className="container static-page">
      <h1 className="page-title">Contact Us</h1>
      <p className="page-body">
        Message us on WhatsApp any time, or reach us during opening hours (8am – 8pm daily).
        We usually reply within a few minutes.
      </p>
      <div className="contact-cards">
        <div className="contact-card">
          <div className="contact-label">WhatsApp</div>
          <a className="btn btn-whatsapp" href={href} target="_blank" rel="noreferrer">
            <WhatsAppIcon /> Chat on WhatsApp
          </a>
        </div>
        <div className="contact-card">
          <div className="contact-label">Phone</div>
          <div className="contact-value">{formatPhone(whatsappNumber)}</div>
        </div>
        <div className="contact-card">
          <div className="contact-label">Email</div>
          <div className="contact-value">{EMAIL}</div>
        </div>
      </div>
    </div>
  );
}
