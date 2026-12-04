/*
 * Viva: Loads and refreshes the signed-in user's notification history.
 * After marking an item as read, the screen refreshes both the history and the unread count in the header.
 */

import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useResource } from "../../shared/hooks/useResource.js";
import { Notice } from "../../shared/ui/Notice.jsx";
import { PageHeading } from "../../shared/ui/PageHeading.jsx";
import { ResourceState } from "../../shared/ui/ResourceState.jsx";
import { NotificationItem } from "./NotificationItem.jsx";
import "./notifications.css";

export function NotificationsPage() {
  const { refreshUnread } = useOutletContext();
  const resource = useResource("/notifications/", { poll: true });
  const [readIds, setReadIds] = useState(() => new Set());
  function updateRead(id) {
    setReadIds((previous) => new Set(previous).add(id));
    refreshUnread();
    resource.reload();
  }
  return (
    <>
      <PageHeading title="Notifications" description="Updates about your print orders and pickups." />
      <ResourceState resource={resource}>{(items) => items.length ? (
        <ul className="workspace-stack notification-list">
          {items.map((item) => <NotificationItem key={item.id}
            item={{ ...item, is_read: item.is_read || readIds.has(item.id) }} onRead={updateRead} />)}
        </ul>
      ) : <Notice title="No notifications yet">New activity will appear here.</Notice>}</ResourceState>
    </>
  );
}
