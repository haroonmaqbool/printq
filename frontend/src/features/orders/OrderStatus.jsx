// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Status badge (pending, printing, ready, collected).

const statuses = { pending: "Pending", printing: "Printing", ready: "Ready for pickup", collected: "Collected" };

export function OrderStatus({ status }) {
  return <span className={"job-status job-status--" + status}>{statuses[status] || status}</span>;
}
