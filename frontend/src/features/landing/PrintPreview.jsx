/*
 * Viva: Demonstrates an order moving through queued, printing and ready using local sample data.
 * Timers change the preview while it plays and are cleaned up so the demo does not keep running after navigation.
 */

import { useEffect, useState } from "react";
import { Icon } from "../../shared/ui/Icon.jsx";

const stages = [
  { label: "Queued", status: "In the queue", detail: "The print shop has received your order." },
  { label: "Printing", status: "Printing", detail: "The print shop is working on your order." },
  { label: "Ready", status: "Ready for pickup", detail: "Show this token at the print shop." },
];

const readyStage = stages.length - 1;

export function PrintPreview() {
  const [stageIndex, setStageIndex] = useState(readyStage);
  const [playing, setPlaying] = useState(false);
  const stage = stages[stageIndex];

  useEffect(() => {
    if (!playing || stageIndex === readyStage) return;

    const timer = window.setTimeout(() => {
      const nextStage = stageIndex + 1;
      setStageIndex(nextStage);
      if (nextStage === readyStage) setPlaying(false);
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [playing, stageIndex]);

  function togglePreview() {
    if (playing) {
      setPlaying(false);
      return;
    }

    setStageIndex(0);
    setPlaying(true);
  }

  return (
    <section id="print-preview" className="print-preview" aria-labelledby="preview-heading" tabIndex={-1}>
      <div className="preview-heading">
        <h2 id="preview-heading">Print job demo</h2>
        <button className="preview-play" type="button" onClick={togglePreview}>
          <Icon name={playing ? "stop" : "play"} />
          {playing ? "Stop preview" : "Play preview"}
        </button>
      </div>

      <div className="ticket">
        <div className="ticket-file">
          <span className="ticket-icon"><Icon name="file" /></span>
          <div>
            <h3>CS-301 Lab Manual.pdf</h3>
            <p>24 pages · Double-sided · B&amp;W</p>
          </div>
        </div>
        <div className="ticket-pickup">
          <div aria-live="polite" aria-atomic="true">
            <div key={stage.label} className="ticket-status">
              <span className="status-badge" data-stage={stage.label}>{stage.status}</span>
              <p>{stage.detail}</p>
            </div>
          </div>
          <div className="ticket-token">
            <span>Pickup token</span>
            <strong>084</strong>
          </div>
        </div>
      </div>

      <div className="preview-stages" role="group" aria-label="Preview a print job stage">
        {stages.map(({ label }, index) => (
          <button key={label} type="button" aria-pressed={index === stageIndex} onClick={() => {
            setPlaying(false);
            setStageIndex(index);
          }}>
            <span className="stage-dot" />
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
