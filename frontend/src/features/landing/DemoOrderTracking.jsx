// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Plays a sample order's queue statuses and stops the timer when the step closes.

import { useEffect, useState } from "react";
import { Icon } from "../../shared/ui/Icon.jsx";

const statuses = ["Pending", "Printing", "Ready for pickup"];
const ready = statuses.length - 1;

export function DemoOrderTracking() {
  const [status, setStatus] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing || status === ready) return;
    const timer = window.setTimeout(() => {
      const next = status + 1;
      setStatus(next);
      if (next === ready) setPlaying(false);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [playing, status]);

  function togglePlayback() {
    if (!playing && status === ready) setStatus(0);
    setPlaying(!playing);
  }

  return (
    <div className="demo-screen" aria-label="Example order tracking">
      <div className="demo-screen-title"><Icon name="file" /><h4>My Orders</h4></div>
      <div className="demo-file">
        <Icon name="file" />
        <div><strong>CS-301 Lab Manual.pdf</strong><span>Pickup token 084</span></div>
      </div>
      <p className="demo-current-status" role="status" aria-atomic="true">
        <span className="demo-status-tag preview-stage-enter" data-ready={status === ready} key={status}>
          {statuses[status]}
        </span>
      </p>
      <ol className="demo-timeline" aria-label="Sample order statuses">
        {statuses.map((label, index) => (
          <li key={label} aria-current={index === status ? "step" : undefined} data-reached={index <= status}>
            {label}
          </li>
        ))}
      </ol>
      <button className="button button-outline demo-play" type="button" onClick={togglePlayback}>
        <Icon name={playing ? "stop" : "play"} />
        {playing ? "Pause status demo" : status === ready ? "Replay status demo" : "Play status demo"}
      </button>
    </div>
  );
}
