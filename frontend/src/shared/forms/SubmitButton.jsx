// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Submit button that is disabled while saving.

import "./forms.css";

export function SubmitButton({ pending, pendingLabel, children }) {
  return (
    <button type="submit" className="button button-primary auth-submit" disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}
