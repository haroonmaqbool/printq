/*
 * Viva: Tracks one in-progress action for a form or button and captures failures for the UI.
 * It prevents duplicate submissions and aborts in-flight work when the component leaves the page.
 */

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
