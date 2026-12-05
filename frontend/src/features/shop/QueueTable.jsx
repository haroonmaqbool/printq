// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Table of orders in the shop queue.

import { campusTime, money } from "../../shared/lib/campus.js";
import { orderTitle, tokenLabel } from "../orders/orderPresentation.js";
import { OrderStatus } from "../orders/OrderStatus.jsx";
import { QueueOrderActions } from "./QueueOrderActions.jsx";
import "./queue.css";

export function QueueTable({ orders, onChanged }) {
  return (
    <div className="workspace-panel">
      <table className="shop-table" aria-label="Print orders">
        <thead><tr>
          <th scope="col">Order</th><th scope="col">Token</th><th scope="col">Need by</th>
          <th scope="col">Status</th><th scope="col">Actions</th>
        </tr></thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <th scope="row">
                <strong>{orderTitle(order)}</strong>
                <span className="shop-cell-secondary">#{order.id} · {order.student_name || order.student} · {money(order.price)}</span>
                <span className="shop-cell-secondary">Pages {order.page_from}–{order.page_to} · {order.copies} {order.copies === 1 ? "copy" : "copies"} · {order.color ? "Colour" : "B&W"} · {order.double_sided ? "Double-sided" : "Single-sided"} · {order.binding === "none" ? "No binding" : order.binding}</span>
              </th>
              <td>
                <span className="shop-cell-label" aria-hidden="true">Token</span>
                <b className="workspace-code">{tokenLabel(order.token)}</b>
                <span className="shop-cell-secondary">{order.pickup_shop_name}</span>
              </td>
              <td>
                <span className="shop-cell-label" aria-hidden="true">Need by</span>{campusTime(order.need_by)}
                {order.estimated_ready_at && !order.ready_at && <span className="shop-cell-secondary">Ready about {campusTime(order.estimated_ready_at)}</span>}
              </td>
              <td><span className="shop-cell-label" aria-hidden="true">Status</span><OrderStatus status={order.status} /></td>
              <td><span className="shop-cell-label" aria-hidden="true">Actions</span><QueueOrderActions order={order} onChanged={onChanged} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
