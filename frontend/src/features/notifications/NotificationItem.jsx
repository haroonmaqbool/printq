/*
 * Viva: Renders one notification and lets the user mark it as read through Django.
 * Order-related notices link to the relevant student or shop view. The read state is updated after the server responds.
 */

import { Link } from "react-router-dom";
import { useAuth } from "../../shared/session/useAuth.js";
import { campusTime } from "../../shared/lib/campus.js";
import { ErrorSummary } from "../../shared/forms/ErrorSummary.jsx";
import { useSubmission } from "../../shared/hooks/useSubmission.js";
import "./notifications.css";

export function NotificationItem({ item, onRead }) {
  const { user, request } = useAuth();
  const { error, pending, submit } = useSubmission();
  async function markRead(signal) {
    const saved = await request("/notifications/" + item.id + "/read/", { method: "PATCH", signal });
    if (!signal.aborted) onRead(saved.id);
  }
  return (
    <li className="workspace-panel workspace-padded notification-item">
      <div>
        <div className="notification-header"><time dateTime={item.created_at}>{campusTime(item.created_at)}</time>
          {!item.is_read && <span className="job-status job-status--ready">Unread</span>}</div>
        <p>{item.message}</p>
        {item.order && <Link className="workspace-text-link" to={user.is_staff ? "/shop" : "/orders/" + item.order}>
          {user.is_staff ? "Open print shop queue" : "View order"}
        </Link>}
        <ErrorSummary error={error} />
      </div>
      <button type="button" className="button button-outline" disabled={pending} aria-disabled={item.is_read || undefined}
        onClick={() => { if (!item.is_read) submit(markRead); }}>
        {item.is_read ? "Read" : pending ? "Saving…" : "Mark as read"}
      </button>
    </li>
  );
}
