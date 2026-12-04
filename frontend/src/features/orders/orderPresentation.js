// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Small helpers to show the order title, token and ready time.

import { campusTime } from "../../shared/lib/campus.js";

export const tokenLabel = (token) => String(token).padStart(3, "0");
export const orderTitle = (order) => order.handout_title || order.file_name?.split("/").pop() || "Print order #" + order.id;

export function timing(order) {
  if (order.status === "collected") return order.ready_at ? "Ready " + campusTime(order.ready_at) : "Collected";
  if (order.status === "ready") return order.ready_at ? "Ready since " + campusTime(order.ready_at) : "Ready at the counter";
  return order.estimated_ready_at ? "Estimated ready " + campusTime(order.estimated_ready_at) : "Ready estimate unavailable";
}
