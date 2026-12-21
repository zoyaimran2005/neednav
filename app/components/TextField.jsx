import Icon from "./Icon";

// A label with its input box. "icon" and "error" are optional.
// Anything else (type, placeholder, required...) goes straight onto the <input>.
export default function TextField({ label, name, icon, error, ...inputProps }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <div className="field-box">
        {icon && <span className="field-icon"><Icon name={icon} /></span>}
        <input
          id={name}
          name={name}
          className={icon ? "has-left-icon" : undefined}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          {...inputProps}
        />
      </div>
      {error && <p id={`${name}-error`} className="field-error">{error}</p>}
    </div>
  );
}
