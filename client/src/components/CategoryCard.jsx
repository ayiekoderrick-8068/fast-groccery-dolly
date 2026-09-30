import { Link } from "react-router-dom";
import { imageUrl } from "../api";

export default function CategoryCard({ category }) {
  return (
    <Link to={`/shop/${category.slug}`} className="category-card">
      <img src={imageUrl(category.image)} alt={category.name} className="category-card-image" />
      <div className="category-card-body">
        <h3>{category.name}</h3>
        <p>{category.cardText}</p>
      </div>
    </Link>
  );
}
