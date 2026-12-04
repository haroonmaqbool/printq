/*
 * Viva: Displays the print shop's order list with student, print settings, deadline, status and actions.
 * Desktop rows reflow into labeled sections on smaller screens. Only the relevant action is shown for each status.
 */

import { campusDate, campusTime, money } from "../../shared/lib/campus.js";
import { orderTitle, tokenLabel } from "../orders/orderPresentation.js";
import { OrderStatus } from "../orders/OrderStatus.jsx";
import { QueueOrderActions } from "./QueueOrderActions.jsx";
import "./queue.css";

export function QueueTable({ orders, onChanged }) {
  return (
    <div className="workspace-panel">
      <table className="shop-table" role="table" aria-label="Print orders">
        <thead role="rowgroup"><tr role="row">
          <th scope="col" role="columnheader">Order</th><th scope="col" role="columnheader">Schedule</th>
          <th scope="col" role="columnheader">Status</th><th scope="col" role="columnheader">Actions</th>
        </tr></thead>
        <tbody role="rowgroup">
          {orders.map((order) => (
            <tr key={order.id} role="row">
              <th scope="row" role="rowheader">
                <span className="shop-cell-label" aria-hidden="true">Order</span>
                <strong>{orderTitle(order)}</strong>
                <span className="shop-cell-secondary">#{order.id} · {order.student} · {campusDate(order.created_at)}</span>
                <span className="shop-cell-secondary">{order.page_from}–{order.page_to} · {order.copies} {order.copies === 1 ? "copy" : "copies"} · {order.color ? "Colour" : "B&W"} · {order.double_sided ? "Double-sided" : "Single-sided"} · {order.binding === "none" ? "No binding" : order.binding}</span>
              </th>
              <td role="cell">
                <span className="shop-cell-label" aria-hidden="true">Schedule</span><strong>{campusTime(order.need_by)}</strong>
                <span className="shop-cell-secondary">{order.ready_at ? "Ready " + campusTime(order.ready_at)
                  : order.estimated_ready_at ? "Estimated " + campusTime(order.estimated_ready_at) : "Estimate unavailable"}</span>
              </td>
              <td role="cell">
                <span className="shop-cell-label" aria-hidden="true">Status</span><OrderStatus status={order.status} />
                <span className="shop-cell-secondary">Token <b className="workspace-code">{tokenLabel(order.token)}</b></span>
                <span className="shop-cell-secondary">{money(order.price)} · {order.is_paid ? "Paid" : "Cash at pickup"}</span>
              </td>
              <td role="cell"><span className="shop-cell-label" aria-hidden="true">Actions</span><QueueOrderActions order={order} onChanged={onChanged} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
