// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Order details page with the pickup token, edit and cancel.

import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../shared/session/useAuth.js";
import { campusDate, campusTime, money } from "../../shared/lib/campus.js";
import { orderTitle, timing, tokenLabel } from "./orderPresentation.js";
import { OrderStatus } from "./OrderStatus.jsx";
import { useResource } from "../../shared/hooks/useResource.js";
import { ConfirmAction } from "../../shared/ui/ConfirmAction.jsx";
import { DownloadButton } from "../../shared/ui/DownloadButton.jsx";
import { PageHeading } from "../../shared/ui/PageHeading.jsx";
import { ResourceState } from "../../shared/ui/ResourceState.jsx";
import "./orders.css";

export function OrderDetailsPage() {
  const { id } = useParams();
  const { request } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const resource = useResource("/orders/" + encodeURIComponent(id) + "/", { poll: true });
  return (
    <>
      <PageHeading title={"Order #" + id} back={["/", "My Orders"]} />
      {state?.notice && <p className="workspace-success" role="status">{state.notice}</p>}
      <ResourceState resource={resource}>{(order) => (
        <div className="workspace-split">
          <section className="workspace-panel workspace-padded">
            <div className="inline-heading"><h2>{orderTitle(order)}</h2><OrderStatus status={order.status} /></div>
            <dl className="workspace-dl">
              <div><dt>Pages</dt><dd>{order.page_from}–{order.page_to} of {order.total_pages}</dd></div>
              <div><dt>Copies</dt><dd>{order.copies}</dd></div>
              <div><dt>Colour</dt><dd>{order.color ? "Colour" : "Black and white"}</dd></div>
              <div><dt>Sides</dt><dd>{order.double_sided ? "Double-sided" : "Single-sided"}</dd></div>
              <div><dt>Pickup shop</dt><dd>{order.pickup_shop_name}</dd></div>
              <div><dt>Binding</dt><dd>{order.binding === "none" ? "No binding" : order.binding}</dd></div>
              <div><dt>Needed by</dt><dd>{campusTime(order.need_by)}</dd></div>
            </dl>
            <div className="workspace-actions">
              {(order.file_name || order.handout) && <DownloadButton path={"/orders/" + order.id + "/file/"} filename={"order-" + order.id + ".pdf"} />}
              {order.status === "pending" && (
                <>
                  <Link className="button button-outline" to={"/orders/" + order.id + "/edit"}>Edit order</Link>
                  <ConfirmAction danger trigger="Cancel order" title="Cancel this order?" confirm="Cancel order"
                    message="The print shop will no longer see this order in its queue."
                    onConfirm={async (signal) => {
                      try {
                        await request("/orders/" + order.id + "/", { method: "DELETE", signal });
                      } catch (error) {
                        if (!signal.aborted && (error.status === 400 || error.status === 404)) resource.reload();
                        throw error;
                      }
                      if (!signal.aborted) navigate("/", { replace: true, state: { notice: "Order cancelled." } });
                    }} />
                </>
              )}
            </div>
          </section>
          <aside className="workspace-panel workspace-padded pickup-summary">
            <h2>Pickup token</h2><strong className="pickup-token-number">{tokenLabel(order.token)}</strong>
            <p>{campusDate(order.created_at)} · Order #{order.id}</p>
            <p>{timing(order)}</p>
            <div className="summary-total"><span>{order.is_paid ? "Paid" : "Cash at pickup"}</span><strong>{money(order.price)}</strong></div>
          </aside>
        </div>
      )}</ResourceState>
    </>
  );
}
