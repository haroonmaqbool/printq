// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Hook for submitting a form: shows "pending" while saving and keeps the error to show.

import { useRef, useState } from "react";

export function useSubmission() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const inFlight = useRef(false);

  async function submit(action) {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError(null);
    try {
      return await action();
    } catch (failure) {
      setError(failure);
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return { pending, error, setError, submit };
}
