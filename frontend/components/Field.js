/** A labelled input, select or textarea with its hint and server error. */
export default function Field({ label, name, error, hint, options, rows, ...inputProps }) {
  const noteId = `${name}-note`;
  const shared = {
    id: name,
    name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error || hint ? noteId : undefined,
    ...inputProps,
  };

  let control = <input {...shared} />;
  if (rows) control = <textarea rows={rows} {...shared} />;
  if (options) {
    control = (
      <select {...shared}>
        {options.map((option) => {
          const { value, label: text } =
            typeof option === "string" ? { value: option, label: option } : option;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
    );
  }

  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {control}
      {(error || hint) && (
        <p id={noteId} className={error ? "field__error" : "field__hint"}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
