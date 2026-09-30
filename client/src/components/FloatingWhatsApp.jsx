import { useSettings, whatsappLink } from "../SettingsContext";
import { WhatsAppIcon } from "./CartDrawer";

// Always-visible "ask us a question" button. Deliberately separate from the
// cart's checkout flow (different message, no dependency on cart state) so
// it never gets in the way of an in-progress order.
export default function FloatingWhatsApp() {
  const { whatsappNumber } = useSettings();
  const href = whatsappLink(whatsappNumber, "Hello Fast Frosty Supplies, I have a question about your products.");
  return (
    <a className="floating-whatsapp" href={href} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp">
      <WhatsAppIcon size={28} />
    </a>
  );
}
