import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { ShopProvider } from "./context/ShopContext";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import CatalogPage from "./pages/CatalogPage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import OrderPage from "./pages/OrderPage";
import ContactsPage from "./pages/ContactsPage";
import NotFoundPage from "./pages/NotFoundPage";
import "./responsive.css";
import "./App.css";

function PageNavigation() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${document.querySelector("h1")?.textContent || "Магазин светильников"} | СВЕТ`;
    document.getElementById("main")?.focus();
  }, [pathname]);
  return null;
}
function OrderRoute() {
  const { search } = useLocation();
  return <OrderPage key={search} />;
}
export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ShopProvider>
        <a className="skip-link" href="#main">
          Перейти к содержимому
        </a>
        <Header />
        <main className="container" id="main" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/catalog/:productId" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/order" element={<OrderRoute />} />
            <Route path="/contacts" element={<ContactsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <PageNavigation />
        <footer className="site-footer">
          <div className="container site-footer__inner">
            <p>2026 СВЕТ — учебный проект</p>
            <p>Филиппов К.А. · ЭФБО-13-25 · КР №5</p>
          </div>
        </footer>
      </ShopProvider>
    </BrowserRouter>
  );
}
