export default function LoadState({ loading, error, retry }) {
  if (loading)
    return (
      <p className="form-message" role="status">
        Загружаем светильники…
      </p>
    );
  if (error)
    return (
      <div className="empty-state" role="alert">
        <h2>Не удалось загрузить товары</h2>
        <p>{error}</p>
        <button className="button" onClick={retry}>
          Повторить загрузку
        </button>
      </div>
    );
  return null;
}
