import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Landing from "./pages/Landing";
import Shop from "./pages/Shop";
import CategoryPage from "./pages/CategoryPage";
import MeatPoultryPage from "./pages/MeatPoultryPage";
import BulkOrders from "./pages/BulkOrders";
import ProductPage from "./pages/ProductPage";
import About from "./pages/About";
import Contact from "./pages/Contact";
import CartDrawer from "./components/CartDrawer";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import Footer from "./components/Footer";

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/meat-poultry" element={<MeatPoultryPage />} />
          <Route path="/shop/:slug" element={<CategoryPage />} />
          <Route path="/bulk-orders" element={<BulkOrders />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/bundle/:id" element={<ProductPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<div className="container empty-state">Page not found.</div>} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer />
      <FloatingWhatsApp />
    </>
  );
}
