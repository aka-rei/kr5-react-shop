// Компоненты не зависят от источника данных. Для backend задайте VITE_API_URL.
const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, "");
function validateProducts(products) {
  const ids = new Set();
  if (
    !Array.isArray(products) ||
    products.some((p) => {
      if (
        !p ||
        !Number.isInteger(p.id) ||
        ids.has(p.id) ||
        typeof p.title !== "string" ||
        !Number.isFinite(p.price) ||
        p.price < 0 ||
        typeof p.category !== "string" ||
        typeof p.isAvailable !== "boolean" ||
        !["dome", "line", "point"].includes(p.image) ||
        typeof p.description !== "string"
      )
        return true;
      ids.add(p.id);
      return false;
    })
  )
    throw new Error("Сервер вернул некорректный список товаров.");
  return products;
}
async function request(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok)
    throw new Error(`Не удалось загрузить товары (HTTP ${response.status}).`);
  try {
    return await response.json();
  } catch {
    throw new Error("Не удалось прочитать данные товаров.");
  }
}
export async function getProducts({ signal } = {}) {
  return validateProducts(
    await request(
      apiUrl
        ? `${apiUrl}/products`
        : `${import.meta.env.BASE_URL}products.json`,
      signal,
    ),
  );
}
export async function getProductById(productId, { signal } = {}) {
  if (!/^\d+$/.test(String(productId))) return null;
  // При подключении backend можно заменить на GET /products/:id.
  const products = await getProducts({ signal });
  return products.find((p) => p.id === Number(productId)) ?? null;
}
