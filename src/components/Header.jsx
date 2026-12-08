import { NavLink, Link } from "react-router-dom";
import { useShop } from "../context/ShopContext";
export default function Header() {
  const { count, notice, storageFailed } = useShop();
  const links = [
    ["/", "Главная"],
    ["/catalog", "Каталог"],
    ["/order", "Заявка"],
    ["/contacts", "Контакты"],
    ["/cart", `Корзина (${count})`],
  ];
  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link
            to="/"
            className="site-header__logo"
            aria-label="СВЕТ — главная"
          >
            СВЕТ
          </Link>
          <nav aria-label="Основная навигация">
            <ul className="site-nav__list">
              {links.map(([to, label]) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={to === "/"}
                    className={({ isActive }) =>
                      `site-nav__link${isActive ? " site-nav__link--active" : ""}`
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <div className="container shop-message" role="status" aria-live="polite">
        {notice}
      </div>
      {storageFailed && (
        <p className="container storage-note">
          Браузер запретил сохранение. Корзина работает до перезагрузки
          страницы.
        </p>
      )}
    </>
  );
}
