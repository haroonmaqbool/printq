/*
 * Viva: Builds an input with a real label and an optional validation message.
 * A generated ID links the label to the input, and aria-describedby links a validation message to its field.
 */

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
