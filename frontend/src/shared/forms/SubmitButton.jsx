/*
 * Viva: Provides consistent submit text and a pending state for account forms.
 * The control is disabled while the request is running to prevent repeated clicks.
 */

import "./forms.css";

export function SubmitButton({ pending, pendingLabel, children }) {
  return (
    <button type="submit" className="button button-primary auth-submit" disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}
