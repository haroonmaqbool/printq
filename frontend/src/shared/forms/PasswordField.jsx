// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Password input with a show/hide button.

import { useState } from "react";
import { FormField } from "./FormField.jsx";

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
