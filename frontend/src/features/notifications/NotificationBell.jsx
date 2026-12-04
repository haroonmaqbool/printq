/*
 * Viva: Shows the unread notification count and links to notification history.
 * It compares notification IDs between updates so the live announcement only reports newly arrived items.
 */

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../../shared/ui/Icon.jsx";
import "./notifications.css";

export function NotificationBell({ resource }) {
  const unread = resource.data?.length ?? 0;
  const previous = useRef(null);
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    if (!resource.data || resource.error) return;
    const ids = new Set(resource.data.map((item) => item.id));
    if (previous.current) {
      const added = [...ids].filter((id) => !previous.current.has(id)).length;
      if (added) setAnnouncement(added + (added === 1 ? " new notification. " : " new notifications. ") + unread + " unread.");
    }
    previous.current = ids;
  }, [resource.data, resource.error, unread]);
  return (
    <>
      <Link to="/notifications" className="workspace-bell" aria-label={"Notifications" + (unread ? ", " + unread + " unread" : "")}>
        <Icon name="bell" />
        {unread > 0 && <span aria-hidden="true">{unread > 99 ? "99+" : unread}</span>}
      </Link>
      <span className="visually-hidden" role="status">{announcement}</span>
    </>
  );
}
