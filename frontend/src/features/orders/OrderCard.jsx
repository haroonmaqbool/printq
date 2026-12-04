/*
 * Viva: Summarizes an order in the student's list with its document, status, price, date and pickup token.
 * The details link uses the order ID because pickup tokens can repeat on different days.
 */

import { Link } from "react-router-dom";
import { Icon } from "../../shared/ui/Icon.jsx";
import { campusDate, money } from "../../shared/lib/campus.js";
import { orderTitle, timing, tokenLabel } from "./orderPresentation.js";
import { OrderStatus } from "./OrderStatus.jsx";
import "./orders.css";

export function OrderCard({ order }) {
  return (
    <article className="order-card workspace-panel">
      <div className="order-card-main">
        <span className="workspace-file-icon"><Icon name={order.status === "ready" ? "pickup" : "file"} /></span>
        <div>
          <h3><Link to={"/orders/" + order.id}>{orderTitle(order)}</Link></h3>
          <p>{order.handout_course ? order.handout_course + " · " : ""}Order #{order.id} · {campusDate(order.created_at)}</p>
          <p>{timing(order)}</p>
        </div>
      </div>
      <div className="order-card-status"><OrderStatus status={order.status} /><span>{order.is_paid ? "Paid" : "Cash at pickup"}</span></div>
      <div className="order-card-price"><strong>{money(order.price)}</strong><span>Token <b>{tokenLabel(order.token)}</b></span></div>
    </article>
  );
}
