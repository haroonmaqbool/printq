// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Input with its label and error message.

import { useId } from "react";
import "./forms.css";

function FormError({ id, children }) {
  if (!children) return null;
  return <p className="field-error" id={id}>{children}</p>;
}

export function FormField({ label, error, action, ...input }) {
  const id = useId();
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className={action ? "auth-input-wrap auth-input-wrap--action" : "auth-input-wrap"}>
        <input
          {...input}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {action}
      </div>
      <FormError id={`${id}-error`}>{error}</FormError>
    </div>
  );
}
