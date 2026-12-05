// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Simple bar chart of the last 7 days. Each bar's height is its value divided by the biggest value.

import { campusDate, campusTimestamp } from "../../shared/lib/campus.js";

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "Asia/Karachi" });

// "2026-12-05" from Django to "5 Dec 2026"
function dateLabel(date) {
  return campusDate(campusTimestamp(date + "T00:00:00"));
}

export function DailyTrend({ title, records, field, format }) {
  const values = records.map((row) => Number(row[field]));
  const total = values.reduce((sum, value) => sum + value, 0);
  const biggest = Math.max(1, ...values);

  return (
    <section className={"workspace-panel trend-chart trend-chart--" + field}>
      <h2 className="trend-title">{title}</h2>
      <p className="trend-total">{format(total)}</p>
      <div className="trend-bars">
        {records.map((row, index) => (
          <div className="trend-day" key={row.date} title={dateLabel(row.date) + ": " + format(row[field])}>
            <span className="trend-value">{field === "revenue" ? Math.round(values[index]) : values[index]}</span>
            <span className="trend-bar" style={{ height: (values[index] / biggest) * 100 + "%" }} />
            <span className="trend-label">{weekday.format(new Date(campusTimestamp(row.date + "T00:00:00")))}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
