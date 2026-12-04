// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Bar chart for the last 7 days.

import { campusDate } from "../../shared/lib/campus.js";
import "./stats.css";

export function dateLabel(date) {
  return campusDate(date + "T00:00:00+05:00");
}

export function DailyTrend({ title, records, field, format }) {
  const max = Math.max(1, ...records.map((row) => Number(row[field])));
  return (
    <section className="workspace-panel workspace-padded trend-chart" aria-hidden="true">
      <h2>{title}</h2>
      {records.map((row) => (
        <div className="trend-row" key={row.date}>
          <span>{dateLabel(row.date)}</span>
          <span className="trend-track"><span style={{ width: Number(row[field]) / max * 100 + "%" }} /></span>
          <strong>{format(row[field])}</strong>
        </div>
      ))}
    </section>
  );
}
