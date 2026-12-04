import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ApiError, apiRequest } from "../api.js";
import { ErrorSummary, FormField, PasswordField, SubmitButton, fieldError } from "../components/ui/AuthFields.jsx";
import { useSubmission } from "../useSubmission.js";
import { AccountLayout } from "./LoginPage.jsx";

function EmailForm({ isRegistration = false }) {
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

export function RegisterPage() {
  return <EmailForm isRegistration />;
}

export function ResendVerificationPage() {
  return <EmailForm />;
}

export function VerifyEmailPage() {
  const { uid, token } = useParams();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const path = `/auth/verify/${encodeURIComponent(uid)}/${encodeURIComponent(token)}/`;
    apiRequest(path, { signal: controller.signal })
      .then((response) => {
        if (!controller.signal.aborted) setResult({ message: response.message });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ error });
      });
    return () => controller.abort();
  }, [uid, token, attempt]);

  function retry() {
    setResult(null);
    setAttempt((count) => count + 1);
  }

  return (
    <AccountLayout title="Verify your email">
      <div className="account-result">
        <ErrorSummary error={result?.error} />
        {!result && <p role="status">Checking your verification link…</p>}
        {result?.message && <p role="status">{result.message}</p>}
      </div>
      {result && (
        <div className="account-actions">
          <Link className="button button-primary" to="/login">Go to sign in</Link>
          {result.error?.status === 400 && <Link className="account-link" to="/resend-verification">Resend verification email</Link>}
          {result.error && result.error.status !== 400 && (
            <button type="button" className="button button-outline" onClick={retry}>Try again</button>
          )}
        </div>
      )}
    </AccountLayout>
  );
}
