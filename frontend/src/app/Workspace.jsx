// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Layout after login: navbar for students or shop, bell and sign out.

import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import brand from "../assets/logo.webp";
import { useAuth } from "../shared/session/useAuth.js";
import { apiBase } from "../shared/api/client.js";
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
  // the admin only looks at statistics, the shops run the queue
  const links = user.is_superuser ? [["/shop/stats", "Statistics"]]
    : user.is_staff ? [["/shop", "Queue"], ["/shop/prices", "Prices"], ["/shop/stats", "Statistics"]]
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
            {links.map(([url, label]) => <NavLink key={url} end={url !== "/handouts"} to={url}>{label}</NavLink>)}
            {/* the admin also gets Django admin, where every student, shop and order can be seen */}
            {user.is_superuser && <a href={apiBase.replace(/\/api$/, "/admin/")}>Admin panel</a>}
          </nav>
          <div className="workspace-account">
            <span className="workspace-identity">{user.is_superuser ? "Admin" : user.shop_name || user.full_name || user.username}</span>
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
