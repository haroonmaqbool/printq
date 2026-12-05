// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Bell in the navbar with the unread count, and a small alert when a new notification comes in.

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../../shared/ui/Icon.jsx";
import "./notifications.css";

export function NotificationBell({ resource }) {
  const unread = resource.data?.length ?? 0;
  const seenIds = useRef(null); // ids we have already seen, null before the first load
  const [alert, setAlert] = useState("");

  // the list reloads every 5 seconds; if it has an id we have not seen, show that message
  useEffect(() => {
    if (!resource.data) return;
    if (seenIds.current) {
      const newOne = resource.data.find((item) => !seenIds.current.includes(item.id));
      if (newOne) setAlert(newOne.message);
    }
    seenIds.current = resource.data.map((item) => item.id);
  }, [resource.data]);

  // hide the alert after 5 seconds
  useEffect(() => {
    if (!alert) return;
    const timer = setTimeout(() => setAlert(""), 5000);
    return () => clearTimeout(timer);
  }, [alert]);

  return (
    <>
      <Link to="/notifications" className="workspace-bell" aria-label={"Notifications, " + unread + " unread"}>
        <Icon name="bell" />
        {unread > 0 && <span aria-hidden="true">{unread}</span>}
      </Link>
      {alert && (
        <div className="notification-alert" role="status">
          <Icon name="bell" />
          <p>{alert}</p>
          <button type="button" onClick={() => setAlert("")} aria-label="Close">×</button>
        </div>
      )}
    </>
  );
}
