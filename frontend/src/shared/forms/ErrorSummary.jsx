/*
 * Viva: Shows the main form or request error and focuses it when the error appears.
 * This makes a failed submission easy to find before the user returns to the fields that need correction.
 */

import { useLayoutEffect, useRef } from "react";
import "./forms.css";

export function ErrorSummary({ error }) {
  const summary = useRef(null);
  useLayoutEffect(() => {
    if (error) summary.current?.focus();
  }, [error]);
  if (!error) return null;
  return <div className="auth-error" tabIndex={-1} ref={summary}>{error.detail}</div>;
}
