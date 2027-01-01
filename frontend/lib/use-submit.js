import { useState } from "react";

/** Run a form action and keep its pending state and server errors. */
export function useSubmit(action) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  async function onSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    setFieldErrors({});
    try {
      await action(form);
    } catch (problem) {
      setError(problem.message);
      setFieldErrors(problem.fields || {});
    } finally {
      setPending(false);
    }
  }

  return { onSubmit, pending, error, fieldErrors };
}
