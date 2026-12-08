import { Link } from "react-router-dom";
export default function NotFoundPage() {
  return (
    <section className="section empty-state">
      <h1>404 — страница не найдена</h1>
      <p>Проверьте адрес или выберите светильник в каталоге.</p>
      <Link className="button" to="/catalog">
        Открыть каталог
      </Link>
    </section>
  );
}
