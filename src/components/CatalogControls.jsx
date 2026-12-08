import { categories } from "../utils/productUtils";
export default function CatalogControls({ filters, onChange, onReset }) {
  const change = (event) =>
    onChange(
      event.target.name,
      event.target.type === "checkbox"
        ? event.target.checked
        : event.target.value,
    );
  return (
    <aside className="filter" aria-label="Настройки каталога">
      <h2>Подобрать светильник</h2>
      <div className="order-form__field">
        <label htmlFor="search">Название</label>
        <input
          id="search"
          name="search"
          type="search"
          className="order-form__input"
          placeholder="Например, Купол"
          value={filters.search}
          onChange={change}
        />
      </div>
      <div className="order-form__field">
        <label htmlFor="category">Категория</label>
        <select
          id="category"
          name="category"
          className="order-form__select"
          value={filters.category}
          onChange={change}
        >
          <option value="">Все категории</option>
          {Object.entries(categories).map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
      </div>
      <div className="order-form__field">
        <label htmlFor="sort">Сортировка</label>
        <select
          id="sort"
          name="sort"
          className="order-form__select"
          value={filters.sort}
          onChange={change}
        >
          <option value="">По умолчанию</option>
          <option value="price-asc">Сначала дешевле</option>
          <option value="price-desc">Сначала дороже</option>
          <option value="title">По названию</option>
        </select>
      </div>
      <label className="filter__option">
        <input
          type="checkbox"
          name="available"
          checked={filters.available}
          onChange={change}
        />{" "}
        Только в наличии
      </label>
      <button className="button button--secondary" onClick={onReset}>
        Сбросить фильтры
      </button>
    </aside>
  );
}
