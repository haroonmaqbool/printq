// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Login page.

import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../shared/session/useAuth.js";
import { useSubmission } from "../../shared/hooks/useSubmission.js";
import { AccountLayout } from "./AccountLayout.jsx";
import { LoginStory } from "./LoginStory.jsx";
import { ErrorSummary } from "../../shared/forms/ErrorSummary.jsx";
import { FormField } from "../../shared/forms/FormField.jsx";
import { PasswordField } from "../../shared/forms/PasswordField.jsx";
import { SubmitButton } from "../../shared/forms/SubmitButton.jsx";
import { fieldError } from "../../shared/forms/fieldError.js";

export function LoginPage() {
  const { login } = useAuth();
  const { error, pending, setError, submit } = useSubmission();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  function signIn(event) {
    event.preventDefault();
    if (pending) return;
    const fields = {};
    if (!username.trim()) fields.username = "Enter your roll number.";
    if (!password.trim()) fields.password = "Enter your password.";
    if (Object.keys(fields).length) {
      setError({ detail: "Check the highlighted fields and try again.", fields });
      return;
    }
    submit((signal) => login({ username: username.trim(), password }, signal));
  }

  return (
    <AccountLayout title="Sign in" description="Students use their roll number. Print shops use their shop login." aside={<LoginStory />}>
      <form className="account-form" onSubmit={signIn} noValidate aria-busy={pending}>
        <ErrorSummary error={error} />
        {error?.status === 403 && <Link className="account-link" to="/resend-verification">Resend verification email</Link>}
        <FormField label="Roll number" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false}
          required value={username} onChange={(event) => setUsername(event.target.value)}
          error={fieldError(error, "username")} />
        <PasswordField name="password" autoComplete="current-password" required value={password}
          onChange={(event) => setPassword(event.target.value)} error={fieldError(error, "password")} />
        <SubmitButton pending={pending} pendingLabel="Signing in…">Sign in</SubmitButton>
      </form>
      <p className="account-footer">New to PrintQ FCCU? <Link className="account-link" to="/register">Create a student account</Link></p>
    </AccountLayout>
  );
}
