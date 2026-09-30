import { useLocation } from "react-router-dom";
import { useSettings, whatsappLink } from "../SettingsContext";
import { WhatsAppIcon } from "./CartDrawer";

// Always-visible "ask us a question" button. Deliberately separate from the
// cart's checkout flow (different message, no dependency on cart state) so
// it never gets in the way of an in-progress order.
export default function FloatingWhatsApp() {
  const { whatsappNumber } = useSettings();
  const location = useLocation();
  const href = whatsappLink(whatsappNumber, "Hello Fast Frosty Supplies, I have a question about your products.");

  // /bulk-orders has its own mobile summary bar pinned to the same corner,
  // plus its own WhatsApp CTAs throughout - skip the duplicate/overlap there.
  if (location.pathname === "/bulk-orders") return null;

  return (
    <a className="floating-whatsapp" href={href} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp">
      <WhatsAppIcon size={28} />
    </a>
  );
}
