import { useState } from "react";
import { Link } from "react-router-dom";
import useProducts from "../hooks/useProducts";
import { useShop } from "../context/ShopContext";
import { cartTotals, money } from "../utils/productUtils";
import ProductImage from "../components/ProductImage";
import LoadState from "../components/LoadState";
export default function CartPage() {
  const request = useProducts();
  const shop = useShop();
  const [code, setCode] = useState(shop.promo);
  const [message, setMessage] = useState("");
  const lines = shop.items.map((item) => ({
    ...item,
    product: request.data?.find((p) => p.id === item.id),
  }));
  const validLines = lines.filter((line) => line.product?.isAvailable);
  const totals = cartTotals(validLines, shop.promo);
  function apply(event) {
    event.preventDefault();
    const valid = code.trim().toUpperCase() === "SVET10";
    shop.setPromo(valid ? "SVET10" : "");
    setMessage(
      valid ? "Применена скидка 10%." : "Промокод не найден. Скидка снята.",
    );
  }
  return (
    <>
      <h1 className="page-title">Корзина</h1>
      <p className="page-description">
        Проверьте выбранные светильники перед заявкой.
      </p>
      {!shop.items.length ? (
        <div className="empty-state">
          <h2>Корзина пуста</h2>
          <p>Добавьте светильник из каталога.</p>
          <Link className="button" to="/catalog">
            Открыть каталог
          </Link>
        </div>
      ) : (
        <>
          <LoadState {...request} />
          {request.data && (
            <div className="cart-layout">
              <section aria-label="Состав корзины">
                <div className="cart-heading">
                  <h2>Ваши товары</h2>
                  <button
                    className="button button--secondary"
                    onClick={shop.clear}
                  >
                    Очистить корзину
                  </button>
                </div>
                {lines.map(({ id, quantity, product }) => (
                  <article className="cart-item" key={id}>
                    {product && (
                      <ProductImage
                        product={product}
                        className="cart-item__image"
                      />
                    )}
                    <div className="cart-item__info">
                      <h3 className="cart-item__title">
                        {product ? (
                          <Link to={`/catalog/${id}`}>{product.title}</Link>
                        ) : (
                          "Товар больше не доступен"
                        )}
                      </h3>
                      <p>
                        {product?.isAvailable
                          ? `${money(product.price)} за штуку`
                          : "Товар исключён из суммы. Удалите его из корзины."}
                      </p>
                      <div className="quantity">
                        <button
                          className="button button--secondary"
                          disabled={quantity <= 1}
                          aria-label={`Уменьшить количество: ${product?.title || id}`}
                          onClick={() => shop.setQuantity(id, quantity - 1)}
                        >
                          −
                        </button>
                        <span className="quantity__value">{quantity}</span>
                        <button
                          className="button button--secondary"
                          disabled={quantity >= 99}
                          aria-label={`Увеличить количество: ${product?.title || id}`}
                          onClick={() => shop.setQuantity(id, quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div>
                      <p className="cart-item__sum">
                        {product?.isAvailable
                          ? money(product.price * quantity)
                          : "Недоступен"}
                      </p>
                      <button
                        className="button button--secondary"
                        aria-label={`Удалить: ${product?.title || id}`}
                        onClick={() => shop.remove(id)}
                      >
                        Удалить
                      </button>
                    </div>
                  </article>
                ))}
              </section>
              <aside className="cart-summary" aria-label="Итог заказа">
                <h2>Итого</h2>
                <form onSubmit={apply}>
                  <label htmlFor="promo">Промокод</label>
                  <input
                    id="promo"
                    className="order-form__input"
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                  />
                  <p className="order-form__hint">Учебный промокод: SVET10</p>
                  <button className="button button--secondary">
                    Применить
                  </button>
                  <p role="status">
                    {message || (shop.promo ? "Применена скидка 10%." : "")}
                  </p>
                </form>
                <dl className="cart-totals">
                  <dt>Товары</dt>
                  <dd>{money(totals.subtotal)}</dd>
                  <dt>Скидка</dt>
                  <dd>{money(totals.discount)}</dd>
                  <dt className="cart-totals__total">К оплате</dt>
                  <dd className="cart-totals__total">{money(totals.total)}</dd>
                </dl>
                {validLines.length > 0 && validLines.length === lines.length ? (
                  <Link className="button" to="/order?from=cart">
                    Оформить заявку
                  </Link>
                ) : (
                  <p>Для заявки удалите недоступные товары.</p>
                )}
              </aside>
            </div>
          )}
        </>
      )}
    </>
  );
}
