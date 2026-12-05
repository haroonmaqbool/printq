// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Hook for submitting a form: shows "pending" while saving and keeps the error to show.

import { useState } from "react";

export function useSubmission() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  async function submit(action) {
    if (pending) return; // ignore a second click while saving
    setPending(true);
    setError(null);
    try {
      return await action();
    } catch (failure) {
      setError(failure);
    } finally {
      setPending(false);
    }
  }

  return { pending, error, setError, submit };
}
