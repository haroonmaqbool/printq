// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Page to send the verification email again.

import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../shared/api/client.js";
import { useSubmission } from "../../shared/hooks/useSubmission.js";
import { AccountLayout } from "./AccountLayout.jsx";
import { ErrorSummary } from "../../shared/forms/ErrorSummary.jsx";
import { FormField } from "../../shared/forms/FormField.jsx";
import { SubmitButton } from "../../shared/forms/SubmitButton.jsx";
import { fieldError } from "../../shared/forms/fieldError.js";

export function ResendVerificationPage() {
  const { error, pending, setError, submit } = useSubmission();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function resend(event) {
    event.preventDefault();
    if (pending) return;
    if (!email.includes("@")) {
      setError({ detail: "Check the highlighted fields and try again.", fields: { email: "Enter a valid email address." } });
      return;
    }
    submit(async (signal) => {
      const response = await apiRequest("/auth/resend-verification/", { method: "POST", body: { email: email.trim() }, signal });
      setMessage(response.message);
    });
  }

  return (
    <AccountLayout title="Resend verification email" description="Enter the email address you signed up with.">
      {message ? (
        <p className="account-result" role="status">{message}</p>
      ) : (
        <form className="account-form" onSubmit={resend} noValidate aria-busy={pending}>
          <ErrorSummary error={error} />
          <FormField label="Email address" type="email" name="email" autoComplete="email" required
            value={email} onChange={(event) => setEmail(event.target.value)} error={fieldError(error, "email")} />
          <SubmitButton pending={pending} pendingLabel="Sending…">Resend email</SubmitButton>
        </form>
      )}
      <p className="account-footer"><Link className="account-link" to="/login">Back to sign in</Link></p>
    </AccountLayout>
  );
}
