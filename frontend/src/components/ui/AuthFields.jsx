import { useId, useLayoutEffect, useRef, useState } from "react";

export function FormError({ id, children }) {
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

export function PasswordField({ label = "Password", ...input }) {
  const [visible, setVisible] = useState(false);
  return (
    <FormField
      {...input}
      label={label}
      type={visible ? "text" : "password"}
      action={
        <button type="button" className="password-toggle"
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          onClick={() => setVisible(!visible)}>
          {visible ? "Hide" : "Show"}
        </button>
      }
    />
  );
}

export function ErrorSummary({ error }) {
  const summary = useRef(null);
  useLayoutEffect(() => {
    if (error) summary.current?.focus();
  }, [error]);
  if (!error) return null;
  return <div className="auth-error" tabIndex={-1} ref={summary}>{error.detail}</div>;
}

export function SubmitButton({ pending, pendingLabel, children }) {
  return (
    <button type="submit" className="button button-primary auth-submit" disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}

export function fieldError(error, field) {
  const value = error?.fields?.[field];
  return Array.isArray(value) ? value.join(" ") : value;
}
