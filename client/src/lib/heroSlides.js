// Homepage hero slider content. One object per slide - add/remove/reorder
// here rather than editing HeroSlider.jsx or Landing.jsx.
//
// button `kind`:
//   "link"      -> internal navigation (react-router Link), needs `to`
//   "whatsapp"  -> opens a WhatsApp chat, needs `message`; set `wholesale: true`
//                  to use the bulk/business WhatsApp number instead of the
//                  regular one (see SettingsContext)
const CATEGORY = (name) => `/shop?category=${encodeURIComponent(name)}`;

export const HERO_SLIDES = [
  {
    id: "produce",
    image: "/images/hero-bg.jpg",
    alt: "Fresh vegetables in woven market baskets",
    headline: "Fresh Food. Easy Ordering. Delivered to You.",
    text: "Shop fresh produce, meat, poultry and everyday food supplies, then confirm your order directly through WhatsApp.",
    buttons: [
      { label: "Shop Now", kind: "link", to: "/shop" },
      { label: "Order on WhatsApp", kind: "whatsapp", message: "Hello Fast Frosty Supplies, I would like to place an order." },
    ],
  },
  {
    id: "fruits",
    image: "/images/slide-fruits.jpg",
    alt: "Bananas, oranges and watermelon at an open-air African fruit market stall",
    headline: "Fresh Fruits for Every Day",
    text: "Choose from a variety of fresh fruits for your home, business or weekly shopping.",
    buttons: [{ label: "Shop Fruits", kind: "link", to: CATEGORY("Fruits") }],
  },
  {
    id: "vegetables",
    image: "/images/slide-vegetables.jpg",
    alt: "Fresh vegetables including tomatoes, onions, cucumbers and lettuce",
    headline: "Fresh Vegetables, Ready to Order",
    text: "Find everyday kitchen essentials and fresh vegetables in convenient quantities.",
    buttons: [{ label: "Shop Vegetables", kind: "link", to: CATEGORY("Vegetables") }],
  },
  {
    id: "meat",
    image: "/images/slide-meat.jpg",
    alt: "Fresh raw chicken pieces on a wooden board with tomatoes, carrots and okra",
    headline: "Fresh Meat & Poultry",
    text: "Order fresh meat and poultry for your home, restaurant, hotel or business.",
    buttons: [{ label: "Shop Meat & Poultry", kind: "link", to: CATEGORY("Meat & Poultry") }],
  },
  {
    id: "bulk",
    image: "/images/slide-bulk.jpg",
    alt: "Crates of fresh potatoes packed for bulk supply",
    headline: "Supplying Homes & Businesses",
    text: "Need larger quantities? Fast Frosty Supplies also supports bulk and regular supply orders.",
    buttons: [
      { label: "Request Bulk Order", kind: "whatsapp", wholesale: true, message: "Hello Fast Frosty Supplies, I would like to enquire about a bulk food supply order for my business." },
      { label: "Chat on WhatsApp", kind: "whatsapp", message: "Hello Fast Frosty Supplies, I have a question about your products." },
    ],
  },
];
