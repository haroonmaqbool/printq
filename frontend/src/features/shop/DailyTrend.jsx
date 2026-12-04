/*
 * Viva: Draws a small seven-day bar chart from the totals returned by Django.
 * Bar lengths are scaled against the largest value in each series. The statistics page also gives the exact values in a table.
 */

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
