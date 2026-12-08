import { Link, useParams } from "react-router-dom";
import { useEffect } from "react";
import useProducts from "../hooks/useProducts";
import { useShop } from "../context/ShopContext";
import { categories, money } from "../utils/productUtils";
import ProductImage from "../components/ProductImage";
import LoadState from "../components/LoadState";
export default function ProductPage() {
  const { productId } = useParams();
  const request = useProducts(productId);
  const { add } = useShop();
  const product = request.data;
  useEffect(() => {
    if (!request.loading)
      document.title = `${product?.title || "Товар не найден"} | СВЕТ`;
  }, [product, request.loading]);
  if (request.loading || request.error)
    return (
      <section className="section">
        <h1>Светильник</h1>
        <LoadState {...request} />
      </section>
    );
  if (!product)
    return (
      <section className="section empty-state">
        <h1>Товар не найден</h1>
        <p>Такой модели нет в каталоге.</p>
        <Link className="button" to="/catalog">
          Назад в каталог
        </Link>
      </section>
    );
  return (
    <>
      <p className="breadcrumbs">
        <Link to="/catalog">Каталог</Link> / {product.title}
      </p>
      <article className="product section">
        <ProductImage product={product} hero className="product__image" />
        <div>
          <h1>{product.title}</h1>
          <p>{product.description}</p>
          <p>{categories[product.category]}</p>
          <p>{product.isAvailable ? "В наличии" : "Нет в наличии"}</p>
          <p className="product-card__price">{money(product.price)}</p>
          <dl className="product-specs">
            <dt>Высота</dt>
            <dd>{product.height} см</dd>
            <dt>Мощность</dt>
            <dd>{product.power} Вт</dd>
            <dt>Питание</dt>
            <dd>{product.supply}</dd>
          </dl>
          <div className="form-actions">
            <button
              className="button"
              disabled={!product.isAvailable}
              onClick={() => add(product)}
            >
              В корзину
            </button>
            {product.isAvailable && (
              <Link
                className="button button--secondary"
                to={`/order?product=${product.id}`}
              >
                Оставить заявку
              </Link>
            )}
          </div>
          <p>
            <Link to="/catalog">Назад в каталог</Link>
          </p>
        </div>
      </article>
    </>
  );
}
