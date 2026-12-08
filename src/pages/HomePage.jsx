import { Link } from "react-router-dom";
import useProducts from "../hooks/useProducts";
import ProductList from "../components/ProductList";
import ProductImage from "../components/ProductImage";
import LoadState from "../components/LoadState";
export default function HomePage() {
  const request = useProducts();
  return (
    <>
      <section className="hero">
        <div>
          <h1>Настольные светильники</h1>
          <p className="hero__text">
            Лампы для рабочего стола, чтения и освещения комнаты.
          </p>
          <Link className="button" to="/catalog">
            Открыть каталог
          </Link>
        </div>
        <ProductImage
          product={{ image: "dome", title: "Купол" }}
          hero
          className="hero__image"
        />
      </section>
      <section className="section">
        <h2 className="section__title">Преимущества</h2>
        <div className="advantages">
          <div className="advantages__item">
            <h3>Разные модели</h3>
            <p>В каталоге есть лампы для работы и для дома.</p>
          </div>
          <div className="advantages__item">
            <h3>Подробные характеристики</h3>
            <p>
              Размеры, мощность и тип питания указаны на странице каждого
              товара.
            </p>
          </div>
        </div>
      </section>
      <section className="section">
        <h2 className="section__title">Популярные товары</h2>
        <LoadState {...request} />
        {request.data &&
          (request.data.length ? (
            <ProductList products={request.data.slice(0, 3)} />
          ) : (
            <p>Товары скоро появятся.</p>
          ))}
      </section>
      <section className="section">
        <h2>Контакты</h2>
        <p>По вопросам о светильниках можно заполнить форму заявки.</p>
        <Link to="/order">Оставить заявку</Link>
      </section>
    </>
  );
}
