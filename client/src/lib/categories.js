// Single source of truth for the 5 major catalogue categories: the slug
// used in URLs (/shop/:slug), the exact category name stored on each
// product (must match server/data/products.json), banner copy, and the
// banner image. Used by the Shop page's category cards, the header's
// Categories dropdown, and CategoryPage.
export const CATEGORY_LIST = [
  {
    slug: "fruits",
    name: "Fruits",
    cardText: "Fresh seasonal and everyday fruits.",
    pageText: "Shop fresh fruits for your home, business or weekly shopping.",
    image: "/images/mangoes.jpg",
  },
  {
    slug: "vegetables",
    name: "Vegetables",
    cardText: "Fresh vegetables for homes and businesses.",
    pageText: "Everyday fresh vegetables for homes, restaurants and businesses.",
    image: "/images/slide-vegetables.jpg",
  },
  {
    slug: "meat-poultry",
    name: "Meat & Poultry",
    cardText: "Fresh meat and poultry in convenient quantities.",
    pageText: "Fresh meat and poultry available in convenient quantities.",
    image: "/images/slide-meat.jpg",
  },
  {
    slug: "roots-tubers",
    name: "Roots & Tubers",
    cardText: "Potatoes, sweet potatoes, cassava and other essentials.",
    pageText: "Kitchen staples for everyday meals and bulk orders.",
    image: "/images/irish_potatoes.jpg",
  },
  {
    slug: "herbs-greens",
    name: "Herbs & Greens",
    cardText: "Fresh leafy greens and herbs for everyday cooking.",
    pageText: "Fresh leafy greens and herbs for everyday cooking.",
    image: "/images/sukuma_wiki.jpg",
  },
];

export function categoryBySlug(slug) {
  return CATEGORY_LIST.find((c) => c.slug === slug) || null;
}

export function slugForCategoryName(name) {
  return CATEGORY_LIST.find((c) => c.name === name)?.slug || null;
}
