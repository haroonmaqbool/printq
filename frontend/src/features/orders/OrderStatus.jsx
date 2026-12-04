/*
 * Viva: Maps Django's status values to readable labels for both student and shop screens.
 * Each status is written out so the meaning is clear without relying on colour.
 */

const statuses = { pending: "Pending", printing: "Printing", ready: "Ready for pickup", collected: "Collected" };

export function OrderStatus({ status }) {
  return <span className={"job-status job-status--" + status}>{statuses[status] || status}</span>;
}
