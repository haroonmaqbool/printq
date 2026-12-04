import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import { ErrorSummary, FormField, PasswordField, SubmitButton, fieldError } from "../components/ui/AuthFields.jsx";
import { LoginStory } from "../components/ui/LoginStory.jsx";
import { useSubmission } from "../useSubmission.js";
import mark from "../assets/pressline-mark.webp";
import "./accounts.css";

export function AccountLayout({ title, description, children, story = false }) {
  return (
    <div className={story ? "account-layout account-layout--story" : "account-layout"}>
      <main className="account-main">
        <header className="account-brand">
          <Link className="wordmark" to="/welcome">
            <span className="brand-mark"><img src={mark} alt="" width="34" height="34" /></span>
            PrintQ FCCU
          </Link>
        </header>
        <div className="account-content">
          <h1>{title}</h1>
          {description && <p className="account-description">{description}</p>}
          {children}
        </div>
      </main>
      {story && <LoginStory />}
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const { error, pending, setError, submit } = useSubmission();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  function signIn(event) {
    event.preventDefault();
    if (pending) return;
    const fields = {};
    if (!username.trim()) fields.username = "Enter your username.";
    if (!password.trim()) fields.password = "Enter your password.";
    if (Object.keys(fields).length) {
      setError({ detail: "Check the highlighted fields and try again.", fields });
      return;
    }
    submit((signal) => login({ username: username.trim(), password }, signal));
  }

  return (
    <AccountLayout title="Sign in" description="Use the username you registered with." story>
      <form className="account-form" onSubmit={signIn} noValidate aria-busy={pending}>
        <ErrorSummary error={error} />
        {error?.status === 403 && <Link className="account-link" to="/resend-verification">Resend verification email</Link>}
        <FormField label="Username" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false}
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
