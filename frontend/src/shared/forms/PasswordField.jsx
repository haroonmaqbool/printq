/*
 * Viva: Reuses the standard form field and adds an accessible Show or Hide password control.
 * The toggle changes how the browser displays the input. It does not change the value or save the password.
 */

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
