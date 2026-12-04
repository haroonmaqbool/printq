// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Plots Django's seven daily totals on a zero-based axis.
// Each day exposes its exact value by mouse, touch, or keyboard, and the daily table repeats the data.

import { useId, useRef, useState } from "react";
import { campusDate, campusTimestamp, campusZone } from "../../shared/lib/campus.js";
import { Icon } from "../../shared/ui/Icon.jsx";

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: campusZone });
const axisNumber = new Intl.NumberFormat("en-PK", { notation: "compact", maximumFractionDigits: 1 });
const intervals = 4;

function campusMidnight(date) {
  return campusTimestamp(`${date}T00:00:00`);
}

export function dateLabel(date) {
  return campusDate(campusMidnight(date));
}

function axisStep(peak) {
  const target = Math.max(1, peak / intervals);
  const magnitude = 10 ** Math.floor(Math.log10(target));
  return [1, 2, 5, 10].map((factor) => factor * magnitude).find((step) => step >= target);
}

export function DailyTrend({ title, records, field, format, emptyMessage }) {
  const headingId = useId();
  const controls = useRef([]);
  const [tabStop, setTabStop] = useState(0);
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  const values = records.map((row) => Number(row[field]));
  const total = values.reduce((sum, value) => sum + value, 0);
  const step = axisStep(Math.max(...values));
  const axisMax = step * intervals;
  const activeIndex = hovered ?? focused;
  const activeDay = records[activeIndex];

  function moveFocus(event, index) {
    const last = records.length - 1;
    const targets = {
      ArrowLeft: Math.max(0, index - 1),
      ArrowRight: Math.min(last, index + 1),
      Home: 0,
      End: last,
    };
    if (event.key === "Escape") {
      setHovered(null);
      setFocused(null);
      return;
    }
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    setHovered(null);
    setFocused(targets[event.key]);
    controls.current[targets[event.key]]?.focus();
  }

  return (
    <section className={`workspace-panel trend-chart trend-chart--${field}`}
      aria-labelledby={headingId} style={{ "--day-count": records.length }}>
      <header className="trend-heading">
        <div>
          <h2 id={headingId}>{title}</h2>
          <p className="trend-total">{format(total)}</p>
        </div>
        <span className="trend-icon" aria-hidden="true"><Icon name="chart" /></span>
      </header>
      <div className="trend-graph" onPointerLeave={() => setHovered(null)}>
        <div className="trend-readout">
          {activeDay ? (
            <div className="trend-tooltip" aria-hidden="true"
              style={{ "--active-slot": `${(activeIndex + 0.5) / records.length * 100}%` }}>
              <time dateTime={activeDay.date}>{dateLabel(activeDay.date)}</time>
              <strong>{format(activeDay[field])}</strong>
            </div>
          ) : total === 0 && <span className="trend-empty">{emptyMessage}</span>}
        </div>
        <div className="trend-plot">
          <div className="trend-grid" aria-hidden="true">
            {Array.from({ length: intervals + 1 }, (_, index) => (
              <div className="trend-gridline" key={index} style={{ bottom: `${index / intervals * 100}%` }}>
                <span>{axisNumber.format(step * index)}</span>
              </div>
            ))}
          </div>
          <div className="trend-days" role="group" aria-label={`${title} by day`}
            data-active={Boolean(activeDay)}>
            {records.map((row, index) => (
              <button className="trend-day" key={row.date} type="button"
                ref={(element) => { controls.current[index] = element; }}
                tabIndex={index === tabStop ? 0 : -1}
                aria-label={`${dateLabel(row.date)}, ${format(row[field])}`}
                data-highlighted={index === activeIndex}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(index); }}
                onFocus={() => { setTabStop(index); setFocused(index); }}
                onBlur={() => setFocused(null)}
                onClick={(event) => { event.currentTarget.focus(); setFocused(index); }}
                onKeyDown={(event) => moveFocus(event, index)}
              >
                <span className="trend-bar" aria-hidden="true" data-zero={values[index] === 0}
                  style={{ "--bar-height": `${values[index] / axisMax * 100}%`, "--day-index": index }} />
              </button>
            ))}
          </div>
        </div>
        <div className="trend-labels" aria-hidden="true">
          {records.map((row) => <time key={row.date} dateTime={row.date}>{weekday.format(new Date(campusMidnight(row.date)))}</time>)}
        </div>
      </div>
    </section>
  );
}
