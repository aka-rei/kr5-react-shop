export const emptyForm = {
  name: "",
  email: "",
  phone: "",
  product: "",
  comment: "",
  consent: false,
};
export function sanitizeDraft(value) {
  const result = { ...emptyForm };
  for (const key of ["name", "email", "phone", "product", "comment"]) {
    if (typeof value?.[key] === "string")
      result[key] = value[key].slice(0, key === "comment" ? 1000 : 254);
  }
  // Согласие не восстанавливается автоматически из черновика.
  return result;
}
export function validateForm(values, products, cartReady) {
  const errors = {};
  if (values.name.trim().length < 2 || values.name.trim().length > 50)
    errors.name = "Введите имя от 2 до 50 символов.";
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) ||
    values.email.length > 254
  )
    errors.email = "Введите корректный e-mail.";
  const digits = values.phone.replace(/\D/g, "");
  if (!/^[+\d\s()-]+$/.test(values.phone) || !/^[78]\d{10}$/.test(digits))
    errors.phone = "Введите телефон: +7 (999) 123-45-67.";
  const selected = products.find((p) => String(p.id) === values.product);
  if (!(
    values.product === "consultation" ||
    (values.product === "cart" && cartReady) ||
    selected?.isAvailable
  ))
    errors.product = "Выберите доступный товар или консультацию.";
  if (values.comment.length > 1000)
    errors.comment = "Комментарий должен быть не длиннее 1000 символов.";
  if (values.product === "consultation" && values.comment.trim().length < 10)
    errors.comment = "Опишите вопрос: минимум 10 символов.";
  if (!values.consent)
    errors.consent = "Подтвердите согласие на обработку данных.";
  return errors;
}
