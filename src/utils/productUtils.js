export const categories = {
  home: "Для дома",
  work: "Для работы",
  portable: "Переносные",
};
export const money = (value) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(value);
export const imageUrl = (image, size = "") =>
  `${import.meta.env.BASE_URL}images/${image}${size}.webp`;
export function selectProducts(
  products,
  { search = "", category = "", available = false, sort = "" },
) {
  const result = products.filter(
    (p) =>
      p.title
        .toLocaleLowerCase("ru")
        .includes(search.trim().toLocaleLowerCase("ru")) &&
      (!category || p.category === category) &&
      (!available || p.isAvailable),
  );
  if (sort === "price-asc") result.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") result.sort((a, b) => b.price - a.price);
  if (sort === "title")
    result.sort((a, b) => a.title.localeCompare(b.title, "ru"));
  return result;
}
export function cartTotals(lines, promo) {
  const subtotal = lines.reduce(
    (sum, { product, quantity }) => sum + product.price * quantity,
    0,
  );
  const discount = promo === "SVET10" ? Math.round(subtotal * 0.1) : 0;
  return { subtotal, discount, total: subtotal - discount };
}
