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
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);

  // runs once when the page opens
  useEffect(() => {
    apiRequest(`/auth/verify/${uid}/${token}/`)
      .then((response) => setMessage(response.message))
      .catch((failure) => setError(failure));
  }, [uid, token]);

  return (
    <AccountLayout title="Verify your email">
      <div className="account-result">
        {!message && !error && <p role="status">Checking your link…</p>}
        {message && <p role="status">{message}</p>}
        <ErrorSummary error={error} />
      </div>
      <div className="account-actions">
        <Link className="button button-primary" to="/login">Go to sign in</Link>
        {error && <Link className="account-link" to="/resend-verification">Resend verification email</Link>}
      </div>
    </AccountLayout>
  );
}
