// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Handout batches for the shop (same handout ordered by many students).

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
