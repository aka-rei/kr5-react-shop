import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const products = JSON.parse(
  readFileSync(new URL("../public/products.json", import.meta.url), "utf8"),
);

test("маршруты, прямое открытие и отсутствие ошибок React", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type()))
      errors.push(message.text());
  });
  for (const [url, title] of [
    ["/", "Настольные светильники"],
    ["/catalog", "Каталог светильников"],
    ["/catalog/1", "Купол"],
    ["/catalog/999", "Товар не найден"],
    ["/order", "Заявка на светильник"],
    ["/cart", "Корзина"],
    ["/contacts", "Контакты"],
    ["/unknown-page", "404 — страница не найдена"],
  ]) {
    await page.goto(url);
    await expect(page.locator("h1")).toHaveText(title);
    await expect(page.getByText("Загружаем светильники…")).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test("поиск, комбинированные фильтры, сортировки и сохранение URL", async ({
  page,
}) => {
  await page.goto("/catalog");
  await expect(page.locator(".product-card")).toHaveCount(9);
  await page.getByLabel("Название", { exact: true }).fill("КУПОЛ");
  await expect(page.locator(".product-card")).toHaveCount(3);
  await page.getByLabel("Категория", { exact: true }).selectOption("work");
  await expect(
    page.getByRole("heading", { name: "Ничего не найдено" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Показать весь каталог" }).click();
  await page.getByLabel("Сортировка").selectOption("price-asc");
  await expect(page.locator(".product-card__title").first()).toHaveText(
    "Точка Мини",
  );
  await page.getByLabel("Сортировка").selectOption("price-desc");
  await expect(page.locator(".product-card__title").first()).toHaveText(
    "Купол Софт",
  );
  await page.getByLabel("Сортировка").selectOption("title");
  await expect(page.locator(".product-card__title").first()).toHaveText(
    "Купол",
  );
  // React Router обновляет URL в transition; ждём завершения controlled-обновления.
  await page.getByLabel("Только в наличии").click();
  await expect(page.getByLabel("Только в наличии")).toBeChecked();
  await expect(page.locator(".product-card")).toHaveCount(7);
  await page.reload();
  await expect(page.locator(".product-card")).toHaveCount(7);
  await page.getByRole("link", { name: "Подробнее" }).first().click();
  await expect(page).toHaveURL(/\/catalog\/1$/);
});

test("корзина: сумма, скидка, сохранение, количество, удаление, заявка", async ({
  page,
}) => {
  await page.goto("/catalog");
  await page
    .getByRole("button", { name: "В корзину: Купол", exact: true })
    .click({ clickCount: 2 });
  await page
    .getByRole("button", { name: "В корзину: Линия", exact: true })
    .click();
  await page.getByRole("link", { name: "Корзина (3)" }).click();
  await expect(page.locator(".cart-totals dd").first()).toContainText("24 200");
  await page.getByLabel("Промокод", { exact: true }).fill("svet10");
  await page.getByRole("button", { name: "Применить", exact: true }).click();
  await expect(page.locator("dd.cart-totals__total")).toContainText("21 780");
  await page.reload();
  await expect(page.locator("dd.cart-totals__total")).toContainText("21 780");
  await page.getByRole("link", { name: "Оформить заявку" }).click();
  await expect(page.getByLabel("Товар или тема заявки")).toHaveValue("cart");
  await expect(page.locator(".order-summary")).toContainText("21 780");
  await page.getByRole("link", { name: "Корзина (3)" }).click();
  await page
    .getByRole("button", { name: "Уменьшить количество: Купол" })
    .click();
  await expect(page.getByRole("link", { name: "Корзина (2)" })).toBeVisible();
  await page
    .getByRole("button", { name: "Удалить: Линия", exact: true })
    .click();
  await expect(page.locator(".cart-item")).toHaveCount(1);
  await page.getByRole("button", { name: "Очистить корзину" }).click();
  await expect(
    page.getByRole("heading", { name: "Корзина пуста" }),
  ).toBeVisible();
});

test("controlled-форма: ошибки, черновик, имитация отправки и очистка", async ({
  page,
}) => {
  await page.goto("/order?product=1");
  await page
    .getByRole("button", { name: "Подготовить заявку", exact: true })
    .click();
  await expect(page.locator(".field-error")).toHaveCount(4);
  await page.getByLabel("Имя *", { exact: true }).fill("<b>Тест</b>");
  await page.getByLabel("E-mail *").fill("bad");
  await page.getByLabel("Телефон *").fill("123");
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Подготовить заявку", exact: true })
    .click();
  await expect(page.locator("#email-error")).toBeVisible();
  await expect(page.locator("#phone-error")).toBeVisible();
  await page.getByLabel("E-mail *").fill("test@example.com");
  await page.getByLabel("Телефон *").fill("+7 (999) 123-45-67");
  await page.reload();
  await expect(page.getByLabel("Имя *", { exact: true })).toHaveValue(
    "<b>Тест</b>",
  );
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Подготовить заявку", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Подготовка заявки…" }),
  ).toBeDisabled();
  await expect(page.locator(".order-form [role=status]")).toContainText(
    "<b>Тест</b>, заявка успешно подготовлена",
  );
  await expect(page.locator(".order-form [role=status] b")).toHaveCount(0);
  await expect(page.getByLabel("Имя *", { exact: true })).toHaveValue("");
  await page.reload();
  await expect(page.getByLabel("Имя *", { exact: true })).toHaveValue("");
});

test("API: загрузка, ошибка, повтор, пустой и некорректный JSON", async ({
  page,
}) => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route("**/products.json", async (route) => {
    await gate;
    await route.fulfill({ status: 503, body: "unavailable" });
  });
  await page.goto("/catalog");
  await expect(page.getByText("Загружаем светильники…")).toBeVisible();
  release();
  await expect(
    page.getByRole("heading", { name: "Не удалось загрузить товары" }),
  ).toBeVisible();
  await page.unroute("**/products.json");
  await page.getByRole("button", { name: "Повторить загрузку" }).click();
  await expect(page.locator(".product-card")).toHaveCount(9);
  for (const body of [
    "[]",
    "{bad",
    "{}",
    JSON.stringify([{ ...products[0], price: "bad" }]),
  ]) {
    await page.route("**/products.json", (route) =>
      route.fulfill({ contentType: "application/json", body }),
    );
    await page.reload();
    await expect(
      page.getByRole("heading", {
        name:
          body === "[]" ? "Ничего не найдено" : "Не удалось загрузить товары",
      }),
    ).toBeVisible();
    await page.unroute("**/products.json");
  }
});

test("повреждённое и запрещённое хранилище", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("svet-kr5-cart", "{bad");
    localStorage.setItem("svet-kr5-order-draft", "{bad");
  });
  await page.goto("/cart");
  await expect(
    page.getByRole("heading", { name: "Корзина пуста" }),
  ).toBeVisible();
  await page.goto("/order");
  await expect(page.getByLabel("Имя *", { exact: true })).toHaveValue("");
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error("denied");
    };
  });
  await page.goto("/catalog");
  await page
    .getByRole("button", { name: "В корзину: Купол", exact: true })
    .click();
  await expect(page.getByRole("link", { name: "Корзина (1)" })).toBeVisible();
  await expect(
    page.getByText(
      "Браузер запретил сохранение. Корзина работает до перезагрузки страницы.",
    ),
  ).toBeVisible();
});

test("адаптивность всех страниц и снимки desktop/mobile", async ({ page }) => {
  for (const width of [360, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/",
      "/catalog",
      "/catalog/1",
      "/order",
      "/cart",
      "/contacts",
      "/unknown-page",
    ]) {
      await page.goto(path);
      await expect(page.getByText("Загружаем светильники…")).toHaveCount(0);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
        `${path} at ${width}px`,
      ).toBe(true);
    }
    if ([360, 1440].includes(width)) {
      await page.goto("/catalog");
      await expect(page.locator(".product-card")).toHaveCount(9);
      await page.locator("img").evaluateAll(async (images) => {
        for (const img of images) img.loading = "eager";
        await Promise.all(images.map((img) => img.decode().catch(() => {})));
      });
      await page.screenshot({
        path: `test-results/catalog-${width}.png`,
        fullPage: true,
      });
    }
  }
});
