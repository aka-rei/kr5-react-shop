# СВЕТ — SPA на React

КР №5: «React или Vue SPA интернет-магазина». Выбран React.
Основа — магазин из КР4. **ФИО:** Филиппов К.А. **Группа:** ЭФБО-13-25.

[Репозиторий](https://github.com/aka-rei/kr5-react-shop) · [Сайт](https://aka-rei.github.io/kr5-react-shop/)

## Структура

- `src/App.jsx` — общая оболочка и маршруты;
- `src/pages/` — главная, каталог, товар, корзина, заявка, контакты и 404;
- `src/components/` — шапка, карточки, фильтры, поля формы и состояния загрузки;
- `src/context/ShopContext.jsx` — состояние корзины и localStorage;
- `src/api/productsApi.js` — функции `getProducts()` и `getProductById()`;
- `src/hooks/useProducts.js` — загрузка данных, ошибки и повтор запроса;
- `src/utils/` — фильтрация, расчёт суммы, валидация и хранилище;
- `src/*.css` — оформление и адаптивная сетка из КР4;
- `public/products.json`, `public/images/` — девять товаров и изображения;
- `tests/shop.spec.js` — браузерные проверки.

## Технологии и возможности

React, Vite, JSX, React Router, useState, useEffect и Context.
Поиск по названию, фильтры категории и наличия, сортировка по цене и названию.
Корзина с изменением количества, сохранением и промокодом **SVET10** на скидку 10%.
Controlled-форма проверяет поля, сохраняет черновик и имитирует отправку заявки.
Данные загружаются через fetch; API-слой подготовлен к подключению backend.

Маршруты: `/`, `/catalog`, `/catalog/:productId`, `/cart`, `/order`, `/contacts`.
Несуществующий товар и неизвестный маршрут обрабатываются отдельно.

## Запуск

Нужны Node.js 22.12+ или 24 LTS и npm. Из папки проекта:

```powershell
npm ci
npm run dev
```

Адрес обычно `http://localhost:5173/`. Сборка: `npm run build`, просмотр: `npm run preview`.
Проверки: `npm run lint` и `npm test` (для тестов нужен Google Chrome).
Форма учебная: данные на сервер не отправляются.

## GitHub Pages

Публикация через GitHub Actions при push в `main`, базовый путь — `/kr5-react-shop/`.
`public/404.html` и `main.jsx` обеспечивают открытие прямых ссылок на страницы SPA.
