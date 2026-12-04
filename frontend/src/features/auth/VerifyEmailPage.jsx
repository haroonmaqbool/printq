// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Opens from the email link and sends it to Django to verify the account.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../../shared/api/client.js";
import { ErrorSummary } from "../../shared/forms/ErrorSummary.jsx";
import { AccountLayout } from "./AccountLayout.jsx";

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
