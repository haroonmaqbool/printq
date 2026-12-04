/*
 * Viva: Renders the shop's grouped handout jobs with separate counts for orders and total copies.
 * Django supplies the grouping, and staff can download the shared PDF through the authenticated API.
 */

import { DownloadButton } from "../../shared/ui/DownloadButton.jsx";
import "./queue.css";

export function BatchList({ batches }) {
  return <div className="workspace-card-grid">{batches.map((batch) => (
    <article className="workspace-panel workspace-padded" key={batch.handout}>
      <p className="workspace-code">{batch.handout__course_code}</p>
      <h2 className="batch-title">{batch.handout__title}</h2>
      <dl className="workspace-dl">
        <div><dt>Pending orders</dt><dd>{batch.orders}</dd></div>
        <div><dt>Total copies</dt><dd>{batch.total_copies}</dd></div>
      </dl>
      <DownloadButton path={"/handouts/" + batch.handout + "/file/"} filename={batch.handout__course_code + ".pdf"} />
    </article>
  ))}</div>;
}
