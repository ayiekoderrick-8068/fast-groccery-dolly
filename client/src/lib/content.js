// Static marketing/help copy, shared between the Footer's quick-view modals
// and the dedicated /about and /contact pages, so it's written once.
export const EMAIL = "orders@fastfrostysupplies.co.ke";

export function formatPhone(number) {
  if (!number) return "";
  const digits = number.replace(/\D/g, "");
  // 254 7XX XXX XXX
  const cc = digits.slice(0, 3);
  const rest = digits.slice(3);
  const groups = rest.match(/.{1,3}/g) || [];
  return `+${cc} ${groups.join(" ")}`;
}

export const PAGES = {
  about: {
    title: "About Us",
    body:
      "Fast Frosty Supplies is a food supply platform designed to make ordering fresh food easier. " +
      "Customers browse available produce, meat and poultry, prepare their order online, and " +
      "communicate directly with us through WhatsApp for final confirmation and delivery.\n\n" +
      "We work directly with local farmers and suppliers in and around Eldoret to keep food fresh " +
      "and prices fair, for households as well as restaurants, hotels, shops and offices that need " +
      "regular or bulk supplies.",
  },
  contact: {
    title: "Contact",
    body: "Message us on WhatsApp any time, or reach us during opening hours (8am – 8pm daily). We usually reply within a few minutes.",
  },
  howToOrder: {
    title: "How to Order",
    body:
      "1. Browse the shop and add what you need to your cart.\n" +
      "2. Open the cart and tap \"Order via WhatsApp\".\n" +
      "3. Fill in your name, phone number and delivery location.\n" +
      "4. Send the pre-filled message on WhatsApp - we'll confirm availability, delivery cost, " +
      "payment details and delivery time with you there.",
  },
  delivery: {
    title: "Delivery Information",
    body: "We currently deliver across Eldoret town and surrounding estates. Tell us your location when you order and we'll confirm delivery and cost on WhatsApp.",
  },
  faqs: {
    title: "FAQs",
    body:
      "How do I order? Add items to your cart and tap \"Order on WhatsApp\" — we confirm availability, cost and delivery time there.\n\n" +
      "How do I pay? Cash or M-Pesa on delivery, confirmed with our team on WhatsApp.\n\n" +
      "Can I change my order? Yes, just message us on WhatsApp before it's dispatched.",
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
