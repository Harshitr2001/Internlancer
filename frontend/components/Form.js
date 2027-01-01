import { useSubmit } from "@/lib/use-submit";

/**
 * A card with a heading, fields and one submit button.
 * `children` is a function that receives the server's error for each field.
 */
export default function Form({ title, submitLabel, action, children, footer }) {
  const { onSubmit, pending, error, fieldErrors } = useSubmit(action);
  return (
    <form className="card form" onSubmit={onSubmit}>
      <h1>{title}</h1>
      {error && (
        <p className="alert alert--error" role="alert">
          {error}
        </p>
      )}
      {children(fieldErrors)}
      <button type="submit" className="btn btn--wide" disabled={pending}>
        {pending ? "Please wait..." : submitLabel}
      </button>
      {footer}
    </form>
  );
}
