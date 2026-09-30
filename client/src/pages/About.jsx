import { Link } from "react-router-dom";
import { PAGES } from "../lib/content";

export default function About() {
  return (
    <div className="container static-page">
      <h1 className="page-title">About Fast Frosty Supplies</h1>
      <p className="page-body">{PAGES.about.body}</p>
      <Link to="/shop" className="btn">Shop Now</Link>
    </div>
  );
}
