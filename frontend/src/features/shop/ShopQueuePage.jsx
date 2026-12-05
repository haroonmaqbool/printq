// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Shop queue page with two tabs: active orders and ready for pickup.

import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useResource } from "../../shared/hooks/useResource.js";
import { useAuth } from "../../shared/session/useAuth.js";
import { Notice } from "../../shared/ui/Notice.jsx";
import { PageHeading } from "../../shared/ui/PageHeading.jsx";
import { ResourceState } from "../../shared/ui/ResourceState.jsx";
import { QueueTable } from "./QueueTable.jsx";
import "./queue.css";

const shopViews = {
  active: { label: "Active queue", endpoint: "/shop/queue/", empty: "No pending or printing orders." },
  ready: { label: "Ready for pickup", endpoint: "/orders/", empty: "No orders are waiting for pickup." },
};

export function ShopQueuePage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const selected = params.get("view");
  const tab = Object.hasOwn(shopViews, selected) ? selected : "active";
  const view = shopViews[tab];
  const resource = useResource(view.endpoint, { poll: true });
  const [notice, setNotice] = useState("");
  function onChanged(saved) {
    const messages = { printing: "is printing.", ready: "is ready for pickup.", collected: "was collected and marked paid." };
    setNotice("Order #" + saved.id + " " + messages[saved.status]);
    resource.reload(); // load the list again from Django
  }
  return (
    <>
      <PageHeading title={user.shop_name ? `${user.shop_name} queue` : "Print shop queue"}
        description="Work through orders by need-by time and record each pickup." />
      <div className="workspace-filters" role="group" aria-label="Queue view">
        {Object.entries(shopViews).map(([key, option]) => (
          <button key={key} type="button" className="button button-outline" aria-pressed={tab === key}
            onClick={() => { setNotice(""); setParams(key === "active" ? {} : { view: key }); }}>{option.label}</button>
        ))}
      </div>
      {notice && <p className="workspace-success" role="status">{notice}</p>}
      <ResourceState resource={resource}>{(items) => {
        // the shop's order list has every status, so keep only the ready ones
        const rows = tab === "ready" ? items.filter((order) => order.status === "ready") : items;
        if (!rows.length) return <Notice title={view.empty} />;
        return <QueueTable orders={rows} onChanged={onChanged} />;
      }}</ResourceState>
    </>
  );
}
