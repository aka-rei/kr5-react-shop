import { Link } from "react-router-dom";
import { useShop } from "../context/ShopContext";
import { categories, money } from "../utils/productUtils";
import ProductImage from "./ProductImage";
export default function ProductCard({ product }) {
  const { add } = useShop();
  return (
    <article className="product-card">
      <Link to={`/catalog/${product.id}`} tabIndex={-1} aria-hidden="true">
        <ProductImage product={product} className="product-card__image" />
      </Link>
      {product.badge && (
        <span className="product-card__badge">{product.badge}</span>
      )}
      <div className="product-card__body">
        <p className="product-card__category">
          {categories[product.category] || product.category}
        </p>
        <h2 className="product-card__title">
          <Link to={`/catalog/${product.id}`}>{product.title}</Link>
        </h2>
        <p className="product-card__description">{product.description}</p>
        <p className="product-card__availability">
          {product.isAvailable ? "В наличии" : "Нет в наличии"}
        </p>
        <p className="product-card__price">{money(product.price)}</p>
        <div className="product-card__actions">
          <Link
            className="button button--secondary"
            to={`/catalog/${product.id}`}
          >
            Подробнее
          </Link>
          <button
            className="button"
            disabled={!product.isAvailable}
            onClick={() => add(product)}
            aria-label={`В корзину: ${product.title}`}
          >
            В корзину
          </button>
        </div>
      </div>
    </article>
  );
}
