// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Register page for students. After signing up they get a verification email.

import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../shared/api/client.js";
import { useSubmission } from "../../shared/hooks/useSubmission.js";
import { AccountLayout } from "./AccountLayout.jsx";
import { LoginStory } from "./LoginStory.jsx";
import { ErrorSummary } from "../../shared/forms/ErrorSummary.jsx";
import { FormField } from "../../shared/forms/FormField.jsx";
import { PasswordField } from "../../shared/forms/PasswordField.jsx";
import { SubmitButton } from "../../shared/forms/SubmitButton.jsx";
import { fieldError } from "../../shared/forms/fieldError.js";

export function RegisterPage() {
  const { error, pending, setError, submit } = useSubmission();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  function register(event) {
    event.preventDefault();
    if (pending) return;

    // check the form before sending it to Django
    const fields = {};
    if (!fullName.trim()) fields.full_name = "Enter your full name.";
    if (!/^\d{9}$/.test(username.trim())) fields.username = "Enter your 9 digit roll number.";
    if (!email.includes("@")) fields.email = "Enter a valid email address.";
    if (password.length < 8) fields.password = "Use at least 8 characters.";
    if (password !== confirmPassword) fields.confirm_password = "Passwords do not match.";
    if (Object.keys(fields).length) {
      setError({ detail: "Check the highlighted fields and try again.", fields });
      return;
    }

    submit(async () => {
      const body = { full_name: fullName.trim(), username: username.trim(), email: email.trim(), password, confirm_password: confirmPassword };
      const response = await apiRequest("/auth/register/", { method: "POST", body });
      setMessage(response.message);
    });
  }

  // account created: tell them to check their email
  if (message) {
    return (
      <AccountLayout title="Check your email" aside={<LoginStory />}>
        <p className="account-result" role="status">{message}</p>
        <div className="account-actions">
          <Link className="button button-primary" to="/login">Go to sign in</Link>
          <Link className="account-link" to="/resend-verification">Resend verification email</Link>
        </div>
      </AccountLayout>
    );
  }

  return (
    <AccountLayout title="Create an account" description="For FCCU students." aside={<LoginStory />}>
      <form className="account-form" onSubmit={register} noValidate aria-busy={pending}>
        <ErrorSummary error={error} />
        <FormField label="Full name" name="full_name" autoComplete="name" maxLength={150} required
          value={fullName} onChange={(event) => setFullName(event.target.value)} error={fieldError(error, "full_name")} />
        <FormField label="Roll number" name="username" autoComplete="username" inputMode="numeric" maxLength={9} placeholder="e.g. 271012345"
          required value={username} onChange={(event) => setUsername(event.target.value)}
          error={fieldError(error, "username")} />
        <FormField label="Email address" type="email" name="email" autoComplete="email" required
          value={email} onChange={(event) => setEmail(event.target.value)} error={fieldError(error, "email")} />
        <PasswordField name="password" autoComplete="new-password" required value={password}
          onChange={(event) => setPassword(event.target.value)} error={fieldError(error, "password")} />
        <PasswordField label="Confirm password" name="confirm_password" autoComplete="new-password" required
          value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)}
          error={fieldError(error, "confirm_password")} />
        <SubmitButton pending={pending} pendingLabel="Creating account…">Create account</SubmitButton>
      </form>
      <p className="account-footer">Already have an account? <Link className="account-link" to="/login">Sign in</Link></p>
    </AccountLayout>
  );
}
