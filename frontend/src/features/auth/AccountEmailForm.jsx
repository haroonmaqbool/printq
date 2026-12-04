/*
 * Viva: Reuses the same accessible form for student registration and resending a verification email.
 * The selected mode determines the Django endpoint and required fields. Django is responsible for creating the account and sending mail.
 */

import { useState } from "react";
import { Link } from "react-router-dom";
import { ApiError, apiRequest } from "../../shared/api/client.js";
import { ErrorSummary } from "../../shared/forms/ErrorSummary.jsx";
import { FormField } from "../../shared/forms/FormField.jsx";
import { PasswordField } from "../../shared/forms/PasswordField.jsx";
import { SubmitButton } from "../../shared/forms/SubmitButton.jsx";
import { fieldError } from "../../shared/forms/fieldError.js";
import { useSubmission } from "../../shared/hooks/useSubmission.js";
import { AccountLayout } from "./AccountLayout.jsx";

export function AccountEmailForm({ isRegistration = false }) {
  const { error, pending, setError, submit } = useSubmission();
  const [result, setResult] = useState("");

  function send(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    values.email = values.email.trim();
    const fields = {};
    if (!form.elements.email.validity.valid) fields.email = "Enter a valid email address.";
    if (isRegistration) {
      values.username = values.username.trim();
      if (!values.username) fields.username = "Enter a username.";
      if (values.password.trim().length < 8) fields.password = "Use at least eight characters.";
      if (values.password !== values.confirm_password) fields.confirm_password = "Passwords do not match.";
    }
    setResult("");
    if (Object.keys(fields).length) {
      setError(new ApiError(400, "Check the highlighted fields.", fields));
      return;
    }
    const endpoint = isRegistration ? "/auth/register/" : "/auth/resend-verification/";
    submit(async (signal) => {
      const response = await apiRequest(endpoint, { method: "POST", body: values, signal });
      if (!signal.aborted) setResult(response.message);
    });
  }

  const registered = isRegistration && Boolean(result);
  const title = registered ? "Check your email" : isRegistration ? "Create a student account" : "Resend verification email";
  return (
    <AccountLayout title={title} description={isRegistration ? undefined : "Enter the email address you used to create your account."}>
      {!registered && (
        <form className="account-form" noValidate onSubmit={send}>
          <ErrorSummary error={error} />
          {isRegistration && <FormField label="Username" name="username" autoComplete="username" required
            error={fieldError(error, "username")} />}
          <FormField label="Email address" type="email" name="email" autoComplete="email" required
            error={fieldError(error, "email")} />
          {isRegistration && (
            <>
              <PasswordField name="password" autoComplete="new-password" required error={fieldError(error, "password")} />
              <PasswordField label="Confirm password" name="confirm_password" autoComplete="new-password" required
                error={fieldError(error, "confirm_password")} />
            </>
          )}
          <SubmitButton pending={pending} pendingLabel={isRegistration ? "Creating account…" : "Sending…"}>
            {isRegistration ? "Create account" : "Resend email"}
          </SubmitButton>
        </form>
      )}
      {result && <p className="account-result" role="status">{result}</p>}
      <div className="account-actions">
        <Link className="account-link" to="/login">Back to sign in</Link>
        {registered && <Link className="account-link" to="/resend-verification">Resend verification email</Link>}
      </div>
    </AccountLayout>
  );
}
