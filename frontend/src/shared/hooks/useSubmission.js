// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Hook for submitting a form, keeps the pending and error state.

import { useEffect, useRef, useState } from "react";

export function useSubmission() {
  const active = useRef(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => () => active.current?.abort(), []);

  async function submit(action) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    setError(null);
    try {
      return await action(controller.signal);
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure);
    } finally {
      active.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return { pending, error, setError, submit };
}
