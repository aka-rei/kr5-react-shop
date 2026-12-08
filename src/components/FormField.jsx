export default function FormField({ name, label, error, children }) {
  return (
    <div className="order-form__field">
      <label className="order-form__label" htmlFor={name}>
        {label}
      </label>
      {children}
      {error && (
        <p className="field-error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
