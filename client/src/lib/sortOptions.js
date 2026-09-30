// Shared sort dropdown options for the Shop page and every category page -
// one list so both stay in sync with what the server's /api/products
// ?sort= param actually supports (see server/index.js).
export const SORT_OPTIONS = [
  { value: "popular", label: "Most Popular" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name_asc", label: "Name: A-Z" },
  { value: "newest", label: "Newest" },
];
