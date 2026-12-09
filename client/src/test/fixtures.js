// Synthetic catalogue for tests - deliberately NOT the real products.json, so
// tests stay deterministic when the shop's prices or stock change.

export const PRODUCTS = [
  {
    id: "tomatoes", name: "Test Tomatoes", category: "Vegetables", price: 100, unit: "kg",
    qtyType: "weight", stock: 40, featured: true, popular: true, localProduce: true,
    image: "/images/tomatoes.jpg", description: "Ripe tomatoes. Sold per kg.",
    keywords: ["nyanya", "tomato"], bulkPrice: 90, bulkMinimum: 10, altUnits: ["kg", "crate"],
  },
  {
    id: "bananas", name: "Test Bananas", category: "Fruits", price: 60, unit: "bunch",
    qtyType: "count", stock: 3, featured: false, popular: true,
    image: "/images/bananas.jpg", description: "Sweet bananas.", keywords: ["ndizi"],
  },
  {
    id: "chicken", name: "Test Chicken", category: "Meat & Poultry", price: 500, unit: "kg",
    qtyType: "weight", stock: 10, storage: "Frozen",
    image: "/images/chicken.jpg", description: "Whole chicken.", keywords: ["kuku"],
  },
  {
    id: "kichinjio_beef", name: "Test Butchery Beef", category: "Meat & Poultry", price: 800, unit: "kg",
    qtyType: "weight", stock: 10, subCategory: "Kichinjio Meat",
    image: "/images/beef.jpg", description: "Cut to order.", keywords: ["beef"],
  },
  {
    id: "sold_out", name: "Test Sold Out Mango", category: "Fruits", price: 150, unit: "kg",
    qtyType: "count", stock: 0, image: "/images/mango.jpg", description: "None left.", keywords: ["mango"],
  },
  {
    id: "mystery_cut", name: "Test Mystery Cut", category: "Meat & Poultry", price: 0, priceToConfirm: true,
    unit: "kg", qtyType: "weight", stock: 5, image: "/images/mystery.jpg", description: "Ask us.", keywords: [],
  },
];

export const BUNDLES = [
  {
    id: "bundle-test", name: "Test Veg Basket", description: "A synthetic bundle.", price: 750,
    image: "/images/tomatoes.jpg", items: [{ productId: "tomatoes", qty: 2 }],
  },
];

export const SETTINGS = {
  whatsappNumber: "254700000001",
  wholesaleWhatsappNumber: "254700000002",
  deliveryFee: null,
  captainOrderFee: 100,
  openHour: 8,
  closeHour: 20,
};
