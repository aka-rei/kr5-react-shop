import { useSearchParams } from "react-router-dom";
import useProducts from "../hooks/useProducts";
import { selectProducts, categories } from "../utils/productUtils";
import LoadState from "../components/LoadState";
import CatalogControls from "../components/CatalogControls";
import ProductList from "../components/ProductList";
export default function CatalogPage() {
  const request = useProducts();
  const [params, setParams] = useSearchParams();
  const filters = {
    search: params.get("search") || "",
    category: Object.hasOwn(categories, params.get("category"))
      ? params.get("category")
      : "",
    sort: params.get("sort") || "",
    available: params.get("available") === "true",
  };
  const products = selectProducts(request.data || [], filters);
  const reset = () => setParams({});
  function change(name, value) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(name, value);
        else next.delete(name);
        return next;
      },
      { replace: true },
    );
  }
  return (
    <>
      <h1 className="page-title">Каталог светильников</h1>
      <p className="page-description">
        Выберите свет для дома, работы или вечернего чтения.
      </p>
      <div className="catalog">
        <CatalogControls filters={filters} onChange={change} onReset={reset} />
        <section className="catalog__products" aria-label="Товары">
          <LoadState {...request} />
          {!request.loading && !request.error && (
            <>
              <p className="result-count" role="status">
                Найдено: {products.length} из {request.data.length}
              </p>
              {products.length ? (
                <ProductList products={products} />
              ) : (
                <div className="empty-state">
                  <h2>Ничего не найдено</h2>
                  <p>Попробуйте другое название или категорию.</p>
                  <button className="button" onClick={reset}>
                    Показать весь каталог
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
