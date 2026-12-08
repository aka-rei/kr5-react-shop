import { Link } from "react-router-dom";
export default function ContactsPage() {
  return (
    <>
      <h1 className="page-title">Контакты</h1>
      <p className="page-description">Контактная информация магазина.</p>
      <div className="contacts">
        <section className="contacts__info">
          <h2>Связаться с нами</h2>
          <address>
            <p>
              E-mail: <a href="mailto:hello@svet.example">hello@svet.example</a>
            </p>
            <p>Телефон: +7 (000) 000-00-00</p>
          </address>
          <p className="contacts__note">
            Контакты приведены для учебного примера.
          </p>
        </section>
        <section>
          <h2>Вопрос о светильниках</h2>
          <p>
            Выберите тему «Консультация» в форме заявки и опишите вопрос в
            комментарии.
          </p>
          <Link className="button" to="/order?topic=consultation">
            Оставить вопрос
          </Link>
        </section>
      </div>
    </>
  );
}
