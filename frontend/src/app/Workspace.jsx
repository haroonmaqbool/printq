/*
 * Viva: Provides the shared layout for signed-in users, including role-based navigation, notifications and sign-out.
 * The route renders inside the Outlet. On page changes, focus moves to the main content so keyboard users start in the right place.
 */

import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import brand from "../assets/pressline-mark.webp";
import { useAuth } from "../shared/session/useAuth.js";
import { ErrorSummary } from "../shared/forms/ErrorSummary.jsx";
import { useSubmission } from "../shared/hooks/useSubmission.js";
import { useResource } from "../shared/hooks/useResource.js";
import { NotificationBell } from "../features/notifications/NotificationBell.jsx";
import "./workspace.css";

export function Workspace() {
  const { user, logout } = useAuth();
  const { error, pending, submit } = useSubmission();
  const { pathname } = useLocation();
  const unread = useResource("/notifications/?unread=true", { poll: true });
  const main = useRef(null);
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);
  const links = user.is_staff
    ? [["/shop", "Queue"], ["/shop/prices", "Prices"], ["/shop/stats", "Statistics"]]
    : [["/", "My Orders"], ["/orders/new", "New order"], ["/handouts", "Handouts"]];
  return (
    <>
      <a className="skip-link" href="#workspace-main">Skip to content</a>
      <header className="site-header">
        <div className="page-width workspace-header">
          <Link className="wordmark" to={links[0][0]}>
            <span className="brand-mark"><img src={brand} alt="" width="34" height="34" /></span>PrintQ FCCU
          </Link>
          <nav className="workspace-nav" aria-label="Main navigation">
            <NavLink to="/welcome" end>Home</NavLink>
            {links.map(([url, label]) => <NavLink key={url} end={url !== "/handouts"} to={url}>{label}</NavLink>)}
          </nav>
          <div className="workspace-account">
            <span className="workspace-identity">{user.username}</span>
            <NotificationBell resource={unread} />
            <button type="button" className="button button-outline" disabled={pending} onClick={() => submit(logout)}>
              {pending ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      </header>
      <main className="page-width workspace" id="workspace-main" tabIndex={-1} ref={main}>
        <ErrorSummary error={error} />
        <Outlet context={{ refreshUnread: unread.reload }} />
      </main>
    </>
  );
}
