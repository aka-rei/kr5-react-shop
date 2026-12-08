import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import useProducts from "../hooks/useProducts";
import { useShop } from "../context/ShopContext";
import { readStorage, writeStorage } from "../utils/storage";
import {
  emptyForm,
  sanitizeDraft,
  validateForm,
} from "../utils/formValidation";
import { cartTotals, money } from "../utils/productUtils";
import LoadState from "../components/LoadState";
import FormField from "../components/FormField";
const draftKey = "svet-kr5-order-draft";
export default function OrderPage() {
  const [params] = useSearchParams();
  const request = useProducts();
  const shop = useShop();
  const [values, setValues] = useState(() => {
    const draft = sanitizeDraft(readStorage(draftKey, null));
    if (params.get("product")) draft.product = params.get("product");
    else if (params.get("from") === "cart") draft.product = "cart";
    else if (params.get("topic") === "consultation")
      draft.product = "consultation";
    return draft;
  });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState("");
  const [storageFailed, setStorageFailed] = useState(false);
  const timer = useRef(null);
  const busy = useRef(false);
  const formRef = useRef(null);
  const products = request.data || [];
  const lines = shop.items.map((item) => ({
    ...item,
    product: products.find((p) => p.id === item.id),
  }));
  const cartReady =
    lines.length > 0 && lines.every((line) => line.product?.isAvailable);
  const totals = cartTotals(
    lines.filter((line) => line.product?.isAvailable),
    shop.promo,
  );
  useEffect(() => {
    // Показываем результат сохранения черновика во внешнем хранилище.
    // oxlint-disable-next-line react/set-state-in-effect
    setStorageFailed(!writeStorage(draftKey, { ...values, consent: false }));
  }, [values]);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    [],
  );
  function change(event) {
    const { name, value, checked, type } = event.target;
    setValues((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setSuccess("");
  }
  function reset() {
    setValues({ ...emptyForm });
    setErrors({});
    setSuccess("");
  }
  function submit(event) {
    event.preventDefault();
    if (busy.current) return;
    const next = validateForm(values, products, cartReady);
    setErrors(next);
    setSuccess("");
    if (Object.keys(next).length) {
      formRef.current?.elements.namedItem(Object.keys(next)[0])?.focus();
      return;
    }
    busy.current = true;
    setSending(true);
    const name = values.name.trim();
    timer.current = setTimeout(() => {
      setSuccess(
        `${name}, заявка успешно подготовлена. Это учебная демонстрация: данные не отправлялись на сервер.`,
      );
      setValues({ ...emptyForm });
      setErrors({});
      setSending(false);
      busy.current = false;
    }, 700);
  }
  const fieldProps = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: change,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const missingSelection =
    values.product &&
    !["cart", "consultation"].includes(values.product) &&
    !products.some((p) => String(p.id) === values.product && p.isAvailable);
  return (
    <>
      <h1 className="page-title">Заявка на светильник</h1>
      <p className="page-description">
        Выберите модель или задайте вопрос. Поля со звёздочкой обязательны.
      </p>
      <LoadState {...request} />
      {storageFailed && (
        <p role="status">
          Браузер запретил сохранение черновика. Форма продолжает работать.
        </p>
      )}
      {request.data && (
        <form className="order-form" ref={formRef} onSubmit={submit} noValidate>
          <p className="order-form__hint">
            Учебная форма: отправка имитируется, данные остаются в вашем
            браузере.
          </p>
          {success && (
            <p className="form-message" role="status">
              {success}
            </p>
          )}
          {Object.values(errors).some(Boolean) && (
            <p className="form-message form-message--error" role="alert">
              Проверьте отмеченные поля.
            </p>
          )}
          <fieldset disabled={sending} className="form-fields">
            <FormField name="name" label="Имя *" error={errors.name}>
              <input
                {...fieldProps("name")}
                className="order-form__input"
                autoComplete="name"
                required
                maxLength={50}
              />
            </FormField>
            <FormField name="email" label="E-mail *" error={errors.email}>
              <input
                {...fieldProps("email")}
                type="email"
                className="order-form__input"
                autoComplete="email"
                required
                maxLength={254}
              />
            </FormField>
            <FormField name="phone" label="Телефон *" error={errors.phone}>
              <input
                {...fieldProps("phone")}
                type="tel"
                className="order-form__input"
                autoComplete="tel"
                placeholder="+7 (999) 123-45-67"
                required
                maxLength={30}
              />
            </FormField>
            <FormField
              name="product"
              label="Товар или тема заявки *"
              error={errors.product}
            >
              <select
                {...fieldProps("product")}
                className="order-form__select"
                required
              >
                <option value="">Выберите товар или тему</option>
                <option value="consultation">Консультация</option>
                {(cartReady || values.product === "cart") && (
                  <option value="cart">
                    Все товары корзины{!cartReady ? " — проверьте состав" : ""}
                  </option>
                )}
                {missingSelection && (
                  <option value={values.product} disabled>
                    Выбранный товар недоступен
                  </option>
                )}
                {products
                  .filter((p) => p.isAvailable)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} — {money(p.price)}
                    </option>
                  ))}
              </select>
            </FormField>
            {values.product === "cart" && (
              <section className="order-summary">
                <h2>Состав заявки</h2>
                {cartReady ? (
                  <>
                    <ul>
                      {lines.map(({ product, quantity }) => (
                        <li key={product.id}>
                          {product.title} × {quantity} —{" "}
                          {money(product.price * quantity)}
                        </li>
                      ))}
                    </ul>
                    <p>
                      Скидка: {money(totals.discount)}. Итого:{" "}
                      <strong>{money(totals.total)}</strong>
                    </p>
                  </>
                ) : (
                  <p>
                    Корзина пуста или содержит недоступные товары. Проверьте её
                    состав.
                  </p>
                )}
              </section>
            )}
            <FormField
              name="comment"
              label={`Комментарий${values.product === "consultation" ? " *" : ""}`}
              error={errors.comment}
            >
              <textarea
                {...fieldProps("comment")}
                className="order-form__textarea"
                maxLength={1000}
                rows={4}
              />
            </FormField>
            <div className="order-form__consent">
              <input
                id="consent"
                name="consent"
                type="checkbox"
                checked={values.consent}
                onChange={change}
                required
                aria-invalid={Boolean(errors.consent)}
                aria-describedby={errors.consent ? "consent-error" : undefined}
              />
              <label htmlFor="consent">
                Согласен на обработку персональных данных *
              </label>
              {errors.consent && (
                <p className="field-error" id="consent-error">
                  {errors.consent}
                </p>
              )}
            </div>
            <div className="form-actions">
              <button className="button" type="submit">
                {sending ? "Подготовка заявки…" : "Подготовить заявку"}
              </button>
              <button
                type="button"
                className="button button--secondary"
                onClick={reset}
              >
                Очистить форму
              </button>
            </div>
          </fieldset>
        </form>
      )}
    </>
  );
}
