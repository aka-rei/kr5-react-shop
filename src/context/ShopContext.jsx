import { createContext, useContext, useEffect, useState } from "react";
import { readStorage, writeStorage } from "../utils/storage";
const ShopContext = createContext(null);
const key = "svet-kr5-cart";
function sanitize(value) {
  const items = [];
  if (Array.isArray(value?.items))
    for (const item of value.items) {
      if (
        Number.isInteger(item?.id) &&
        item.id > 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        !items.some((p) => p.id === item.id)
      )
        items.push({ id: item.id, quantity: Math.min(99, item.quantity) });
    }
  return { items, promo: value?.promo === "SVET10" ? "SVET10" : "" };
}
export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => sanitize(readStorage(key, null)));
  const [notice, setNotice] = useState("");
  const [storageFailed, setStorageFailed] = useState(false);
  useEffect(() => {
    // Состояние отражает результат записи во внешнее браузерное хранилище.
    // oxlint-disable-next-line react/set-state-in-effect
    setStorageFailed(!writeStorage(key, cart));
  }, [cart]);
  useEffect(() => {
    const sync = (event) => {
      if (event.key === key || event.key === null)
        setCart(sanitize(readStorage(key, null)));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function add(product) {
    if (!product.isAvailable) return;
    setCart((current) => {
      const exists = current.items.some((item) => item.id === product.id);
      return {
        ...current,
        items: exists
          ? current.items.map((item) =>
              item.id === product.id
                ? { ...item, quantity: Math.min(99, item.quantity + 1) }
                : item,
            )
          : [...current.items, { id: product.id, quantity: 1 }],
      };
    });
    setNotice(
      `«${product.title}» добавлен в корзину. Максимум — 99 штук одной модели.`,
    );
  }
  function setQuantity(id, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return;
    setCart((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === id ? { ...item, quantity } : item,
      ),
    }));
  }
  const value = {
    ...cart,
    add,
    setQuantity,
    notice,
    storageFailed,
    count: cart.items.reduce((sum, item) => sum + item.quantity, 0),
    remove: (id) =>
      setCart((current) => ({
        ...current,
        items: current.items.filter((item) => item.id !== id),
      })),
    clear: () => setCart({ items: [], promo: "" }),
    setPromo: (promo) => setCart((current) => ({ ...current, promo })),
  };
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
// Контекст и небольшой хук намеренно имеют одну точку импорта.
// oxlint-disable-next-line react/only-export-components
export const useShop = () => useContext(ShopContext);
