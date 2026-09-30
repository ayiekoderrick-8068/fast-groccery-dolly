import { useSettings, whatsappLink } from "../SettingsContext";
import { WhatsAppIcon } from "./CartDrawer";

export default function WholesaleSection({
  id = "wholesale",
  heading = "Buying in bulk?",
  text = "Get wholesale pricing for your restaurant, hotel, shop or business.",
  buttonLabel = "Request Bulk Order on WhatsApp",
  message = "Hello Fast Frosty Supplies, I'd like to enquire about wholesale/bulk pricing for my business.",
}) {
  const { wholesaleWhatsappNumber } = useSettings();
  const href = whatsappLink(wholesaleWhatsappNumber, message);
  return (
    <section className="wholesale-section" id={id}>
      <div>
        <h2>{heading}</h2>
        <p>{text}</p>
      </div>
      <a className="btn btn-whatsapp" href={href} target="_blank" rel="noreferrer">
        <WhatsAppIcon /> {buttonLabel}
      </a>
    </section>
  );
}
