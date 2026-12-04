/*
 * Viva: Waits for the session to load before showing protected content, then checks the requested route's role.
 * Guests go to sign-in, students and staff get the appropriate home screen, and unauthorized shop access gets a clear message.
 */

import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../shared/session/useAuth.js";
import { AccountLayout } from "./AccountLayout.jsx";
import { ErrorSummary } from "../../shared/forms/ErrorSummary.jsx";

export function SessionGate({ children, student, staff, guest = false }) {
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
      </AccountLayout>
    );
  }
  return children;
}
