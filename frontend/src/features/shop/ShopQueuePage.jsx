/*
 * Viva: Switches between the active queue, ready-for-pickup orders and handout batches.
 * The active queue keeps Django's need-by ordering. The ready view uses the broader staff order list so orders remain available for collection.
 */

import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useResource } from "../../shared/hooks/useResource.js";
import { Notice } from "../../shared/ui/Notice.jsx";
import { PageHeading } from "../../shared/ui/PageHeading.jsx";
import { ResourceState } from "../../shared/ui/ResourceState.jsx";
import { BatchList } from "./BatchList.jsx";
import { QueueTable } from "./QueueTable.jsx";
import "./queue.css";

const shopViews = {
  active: { label: "Active queue", endpoint: "/shop/queue/", empty: "No pending or printing orders." },
  ready: { label: "Ready for pickup", endpoint: "/orders/", empty: "No orders are waiting for pickup." },
  batches: { label: "Handout batches", endpoint: "/shop/batches/", empty: "No pending handout batches." },
};

export function ShopQueuePage() {
  const [params, setParams] = useSearchParams();
  const selected = params.get("view");
  const tab = Object.hasOwn(shopViews, selected) ? selected : "active";
  const view = shopViews[tab];
  const resource = useResource(view.endpoint, { poll: true });
  const [notice, setNotice] = useState("");
  function onChanged(saved) {
    const messages = { printing: "is printing.", ready: "is ready for pickup.", collected: "was collected and marked paid." };
    setNotice("Order #" + saved.id + " " + messages[saved.status]);
    resource.update((orders) => tab === "active" && saved.status === "ready"
      ? orders.filter((order) => order.id !== saved.id)
      : orders.map((order) => order.id === saved.id ? saved : order));
    resource.reload();
  }
  return (
    <>
      <PageHeading title="Print shop queue" description="Work through orders by need-by time and record each pickup." />
      <div className="workspace-filters" role="group" aria-label="Queue view">
        {Object.entries(shopViews).map(([key, option]) => (
          <button key={key} type="button" className="button button-outline" aria-pressed={tab === key}
            onClick={() => { setNotice(""); setParams(key === "active" ? {} : { view: key }); }}>{option.label}</button>
        ))}
      </div>
      {notice && <p className="workspace-success" role="status">{notice}</p>}
      <ResourceState resource={resource}>{(items) => {
        const rows = tab === "ready" ? items.filter((order) => order.status === "ready")
          .sort((left, right) => Date.parse(left.ready_at || left.updated_at) - Date.parse(right.ready_at || right.updated_at)) : items;
        if (!rows.length) return <Notice title={view.empty} />;
        return tab === "batches" ? <BatchList batches={rows} /> : <QueueTable orders={rows} onChanged={onChanged} />;
      }}</ResourceState>
    </>
  );
}
