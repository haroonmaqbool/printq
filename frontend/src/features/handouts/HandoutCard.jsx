/*
 * Viva: Displays a shared handout with its course code, page count, uploader and actions.
 * The order link passes the handout ID to the order form. Only the uploader sees Delete, and Django decides whether deletion is allowed.
 */

import { Link } from "react-router-dom";
import { useAuth } from "../../shared/session/useAuth.js";
import { campusDate } from "../../shared/lib/campus.js";
import { Icon } from "../../shared/ui/Icon.jsx";
import { ConfirmAction } from "../../shared/ui/ConfirmAction.jsx";
import { DownloadButton } from "../../shared/ui/DownloadButton.jsx";
import "./handouts.css";

export function HandoutCard({ item, onDeleted }) {
  const { request } = useAuth();
  return (
    <article className="workspace-panel workspace-padded handout-card">
      <div className="inline-heading">
        <span className="workspace-file-icon"><Icon name="file" /></span>
        <span className="workspace-code">{item.course_code}</span>
      </div>
      <h2>{item.title}</h2>
      <p className="workspace-muted">{item.total_pages} pages · Shared by {item.uploaded_by} on {campusDate(item.created_at)}</p>
      <div className="workspace-actions">
        <Link className="button button-primary" to={"/orders/new?handout=" + item.id}>Order my copy</Link>
        <DownloadButton path={"/handouts/" + item.id + "/file/"} filename={item.course_code + ".pdf"} />
        {item.is_mine && (
          <ConfirmAction danger trigger="Delete handout" title="Delete this handout?" confirm="Delete handout"
            message="The shared PDF will be removed. Handouts with pending, printing, or ready orders cannot be deleted."
            onConfirm={async (signal) => {
              await request("/handouts/" + item.id + "/", { method: "DELETE", signal });
              if (!signal.aborted) onDeleted();
            }} />
        )}
      </div>
    </article>
  );
}
