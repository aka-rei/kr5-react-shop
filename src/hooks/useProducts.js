import { useEffect, useState } from "react";
import { getProducts, getProductById } from "../api/productsApi";
export default function useProducts(productId) {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${productId ?? "all"}:${attempt}`;
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const request =
      productId === undefined
        ? getProducts
        : (options) => getProductById(productId, options);
    request({ signal: controller.signal })
      .then((data) => {
        if (active) setState({ data, loading: false, error: "", requestKey });
      })
      .catch((error) => {
        if (active && error.name !== "AbortError")
          setState({
            data: null,
            loading: false,
            error: error.message || "Ошибка соединения. Проверьте сеть.",
            requestKey,
          });
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [productId, attempt, requestKey]);
  const current =
    state.requestKey === requestKey
      ? state
      : { data: null, loading: true, error: "" };
  return { ...current, retry: () => setAttempt((n) => n + 1) };
}
