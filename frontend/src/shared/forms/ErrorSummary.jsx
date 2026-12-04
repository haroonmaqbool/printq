// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Error box shown at the top of a form.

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
