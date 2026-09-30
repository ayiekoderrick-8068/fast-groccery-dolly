import { useSettings, whatsappLink } from "../SettingsContext";
import { EMAIL, formatPhone } from "../lib/content";
import { WhatsAppIcon } from "../components/CartDrawer";

function PhoneIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 6-10 7L2 6" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function Contact() {
  const { whatsappNumber } = useSettings();
  const href = whatsappLink(whatsappNumber, "Hello Fast Frosty Supplies, I have a question.");

  return (
    <div className="container" style={{ padding: "40px 0 60px" }}>
      <div className="contact-hero">
        <div className="contact-hero-top">
          <div className="contact-hero-intro">
            <div className="contact-hero-eyebrow">Contact Us</div>
            <h1 className="contact-hero-title">We're Here to Help</h1>
            <p className="contact-hero-text">
              Need to place an order or ask a question? Reach us directly for product enquiries,
              bulk orders and delivery assistance.
            </p>
          </div>
          <a className="contact-hero-whatsapp" href={href} target="_blank" rel="noreferrer">
            <span className="contact-hero-whatsapp-icon"><WhatsAppIcon size={20} /></span>
            Chat on WhatsApp
            <ArrowIcon />
          </a>
        </div>

        <div className="contact-hero-divider" />

        <div className="contact-hero-grid">
          <div className="contact-hero-item">
            <span className="contact-hero-icon"><PhoneIcon /></span>
            <div>
              <div className="contact-hero-label">Call us</div>
              <div className="contact-hero-value">{formatPhone(whatsappNumber)}</div>
            </div>
          </div>
          <div className="contact-hero-item">
            <span className="contact-hero-icon"><MailIcon /></span>
            <div>
              <div className="contact-hero-label">Email</div>
              <div className="contact-hero-value">{EMAIL}</div>
            </div>
          </div>
          <div className="contact-hero-item">
            <span className="contact-hero-icon"><ClockIcon /></span>
            <div>
              <div className="contact-hero-label">Opening hours</div>
              <div className="contact-hero-value">8:00 AM – 8:00 PM daily</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
