// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
// Written by: Haroon Maqbool
//
// All routes live here. Pages get added as we build each step.

import { useEffect } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import { ErrorSummary } from "./components/ui/AuthFields.jsx";
import { RegisterPage, ResendVerificationPage, VerifyEmailPage } from "./pages/AccountPages.jsx";
import { LandingPage } from "./pages/LandingPage.jsx";
import { AccountLayout, LoginPage } from "./pages/LoginPage.jsx";
import { useSubmission } from "./useSubmission.js";

function SessionGate({ children, student, staff, guest = false }) {
  const { user, loading, sessionError, refreshUser, forgetSession } = useAuth();

  if (loading) {
    return <AccountLayout title="Checking your session"><p className="account-result" role="status">Please wait…</p></AccountLayout>;
  }
  if (sessionError) {
    return (
      <AccountLayout title="Could not check your session">
        <div className="account-result"><ErrorSummary error={sessionError} /></div>
        <div className="account-actions">
          <button type="button" className="button button-primary" onClick={refreshUser}>Try again</button>
          <button type="button" className="button button-outline" onClick={forgetSession}>Return to sign in</button>
        </div>
      </AccountLayout>
    );
  }
  if (!user) return guest ? children : <Navigate to="/login" replace />;

  const home = user.is_staff ? "/shop" : "/";
  if (guest || (student && user.is_staff)) return <Navigate to={home} replace />;
  if (staff && !user.is_staff) {
    return (
      <AccountLayout title="Print shop access required" description="This page is available to print shop staff.">
        <div className="account-actions">
          <Link className="button button-primary" to="/">Back to My Orders</Link>
        </div>
        <div className="account-actions"><Link className="button button-primary" to="/">Go to My Orders</Link></div>
      </AccountLayout>
    );
  }
  return children;
}

function Dashboard({ shop = false }) {
  const { user, logout } = useAuth();
  const { error, pending, submit } = useSubmission();
  return (
    <>
      <a className="skip-link" href="#dashboard">Skip to content</a>
      <header className="site-header">
        <nav className="page-width dashboard-nav" aria-label="Account">
          <Link className="wordmark" to="/welcome">PrintQ FCCU</Link>
          <button type="button" className="button button-outline" disabled={pending}
            onClick={() => submit(logout)}>
            {pending ? "Signing out…" : "Sign out"}
          </button>
        </nav>
      </header>
      <main className="page-width dashboard" id="dashboard" tabIndex={-1}>
        <h1>{shop ? "Print shop queue" : "My Orders"}</h1>
        <p className="dashboard-description">Signed in as <strong>{user.username}</strong>.</p>
        <ErrorSummary error={error} />
        <div className="dashboard-status">
          <p>{shop ? "The print shop queue is not available yet." : "Online ordering and order history are not available yet."}</p>
        </div>
      </main>
    </>
  );
}

const pageTitles = {
  "/": "My Orders",
  "/welcome": "Campus printing",
  "/login": "Sign in",
  "/register": "Create a student account",
  "/resend-verification": "Resend verification email",
  "/shop": "Print shop queue",
};

function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = pathname.startsWith("/verify/") ? "Verify email" : pageTitles[pathname] || "Page not found";
    document.title = `${page} | PrintQ FCCU`;
  }, [pathname]);

  return (
    <Routes>
      <Route path="/welcome" element={<LandingPage />} />
      <Route path="/login" element={<SessionGate guest><LoginPage /></SessionGate>} />
      <Route path="/register" element={<SessionGate guest><RegisterPage /></SessionGate>} />
      <Route path="/resend-verification" element={<ResendVerificationPage />} />
      <Route path="/verify/:uid/:token" element={<VerifyEmailPage />} />
      <Route path="/" element={<SessionGate student><Dashboard /></SessionGate>} />
      <Route path="/shop" element={<SessionGate staff><Dashboard shop /></SessionGate>} />
      <Route
        path="*"
        element={
          <main className="page-width missing-page">
            <h1>Page not found</h1>
            <Link className="button button-primary" to="/welcome">Back to PrintQ FCCU</Link>
          </main>
        }
      />
    </Routes>
  );
}

export default App;
