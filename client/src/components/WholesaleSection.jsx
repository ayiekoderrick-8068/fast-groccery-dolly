import { useSettings, whatsappLink } from "../SettingsContext";
import { WhatsAppIcon } from "./CartDrawer";

export default function WholesaleSection() {
  const { wholesaleWhatsappNumber } = useSettings();
  const href = whatsappLink(
    wholesaleWhatsappNumber,
    "Hello Fast Frosty Supplies, I'd like to enquire about wholesale/bulk pricing for my business."
  );
  return (
    <section className="wholesale-section">
      <div>
        <h2>Buying in bulk?</h2>
        <p>Get wholesale pricing for your restaurant, hotel, shop or business.</p>
      </div>
      <a className="btn btn-whatsapp" href={href} target="_blank" rel="noreferrer">
        <WhatsAppIcon /> Request Bulk Order on WhatsApp
      </a>
    </section>
  );
}
