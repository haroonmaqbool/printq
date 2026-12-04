/*
 * Viva: Loads the signed-in student's orders and separates active jobs from collected history.
 * Both lists use the same order-card component. Refreshing the data keeps the student informed as the print shop updates a job.
 */

import { Link, useLocation } from "react-router-dom";
import { Icon } from "../../shared/ui/Icon.jsx";
import { useResource } from "../../shared/hooks/useResource.js";
import { OrderCard } from "./OrderCard.jsx";
import { Notice } from "../../shared/ui/Notice.jsx";
import { PageHeading } from "../../shared/ui/PageHeading.jsx";
import { ResourceState } from "../../shared/ui/ResourceState.jsx";

export function OrdersPage() {
  const orders = useResource("/orders/", { poll: true });
  const { state } = useLocation();
  return (
    <>
      <PageHeading title="My Orders" description="Check what’s printing, ready to collect, or already picked up."
        actions={<Link className="button button-primary" to="/orders/new">New order <Icon name="arrow" /></Link>} />
      {state?.notice && <p className="workspace-success" role="status">{state.notice}</p>}
      <ResourceState resource={orders}>{(items) => {
        const active = items.filter((order) => order.status !== "collected");
        const history = items.filter((order) => order.status === "collected");
        return (
          <>
            <section className="workspace-section" aria-labelledby="active-orders">
              <h2 id="active-orders">Active orders</h2>
              {active.length ? <div className="workspace-stack">{active.map((order) => <OrderCard key={order.id} order={order} />)}</div>
                : <Notice title="No active orders">New print orders will appear here.</Notice>}
            </section>
            <section className="workspace-section" aria-labelledby="order-history">
              <h2 id="order-history">Order history</h2>
              {history.length ? <div className="workspace-stack">{history.map((order) => <OrderCard key={order.id} order={order} />)}</div>
                : <Notice title="No collected orders">Orders appear here after you collect them.</Notice>}
            </section>
          </>
        );
      }}</ResourceState>
    </>
  );
}
