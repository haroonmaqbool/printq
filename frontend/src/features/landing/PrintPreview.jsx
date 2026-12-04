// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// A modal walkthrough of a sample print order, from upload through collection.

import { Icon } from "../../shared/ui/Icon.jsx";
import { DemoOrderTracking } from "./DemoOrderTracking.jsx";
import "./print-preview.css";

const steps = [
  {
    label: "Send file",
    title: "Send your file",
    description: "Upload a PDF or choose a shared class handout. Set the page range, copies, and print options. Review the quote before placing your order.",
  },
  {
    label: "Track order",
    title: "Follow your order",
    description: "My Orders shows your order status and an estimated ready time when available. You’ll get a notification when the shop marks your prints ready.",
  },
  {
    label: "Pick up",
    title: "Pick up at the counter",
    description: "Show your pickup token at the campus print shop. Pay in cash when you collect your prints.",
  },
];

function SamplePrintSettings() {
  return (
    <div className="demo-screen" aria-label="Example new print order">
      <div className="demo-screen-title"><Icon name="upload" /><h4>New print order</h4></div>
      <div className="demo-file">
        <Icon name="file" />
        <div><strong>CS-301 Lab Manual.pdf</strong><span>PDF upload · 24 pages</span></div>
      </div>
      <dl className="demo-settings">
        <div><dt>Pages</dt><dd>1–24</dd></div>
        <div><dt>Copies</dt><dd>2</dd></div>
        <div><dt>Colour</dt><dd>B&amp;W</dd></div>
      </dl>
      <div className="demo-quote">
        <span>Example quote<small>Cash at pickup</small></span>
        <strong>PKR 480.00</strong>
      </div>
    </div>
  );
}

function SamplePickup() {
  return (
    <div className="demo-screen" aria-label="Example pickup">
      <div className="demo-screen-title"><Icon name="pickup" /><h4>Ready for pickup</h4></div>
      <div className="demo-pickup-card">
        <span>Pickup token</span>
        <strong>084</strong>
        <p>CS-301 Lab Manual.pdf</p>
      </div>
      <div className="demo-quote"><span>Cash due at pickup</span><strong>PKR 480.00</strong></div>
    </div>
  );
}

const examples = [SamplePrintSettings, DemoOrderTracking, SamplePickup];

export function PrintPreview({ dialogRef, stepIndex, onStepChange }) {
  const step = steps[stepIndex];
  const Example = examples[stepIndex];
  const lastStep = stepIndex === steps.length - 1;

  return (
    <dialog ref={dialogRef} className="print-preview" aria-labelledby="preview-heading"
      aria-describedby="preview-description"
      onClose={() => onStepChange(null)}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current.close();
      }}>
      <div className="print-preview-panel">
        <header className="preview-heading">
          <div>
            <h2 id="preview-heading">From PDF to pickup</h2>
            <p id="preview-description">Walk through a sample print order.</p>
          </div>
          <button className="button button-outline preview-close" type="button" aria-label="Close demo"
            onClick={() => dialogRef.current.close()}>
            <span aria-hidden="true">×</span>
          </button>
        </header>

        {step && (
          <>
            <div className="preview-stages" role="group" aria-label="Demo steps">
              {steps.map(({ label }, index) => (
                <button key={label} type="button" aria-current={index === stepIndex ? "step" : undefined}
                  onClick={() => onStepChange(index)}>
                  <span className="preview-step-number" aria-hidden="true">{index + 1}</span>
                  {label}
                </button>
              ))}
            </div>
            <div className="preview-content">
              <div className="preview-copy" aria-live="polite" aria-atomic="true">
                <div className="preview-stage-enter" key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </div>
              <div className="preview-stage-enter" key={step.label}><Example /></div>
            </div>
            <footer className="preview-footer">
              <button className="button button-text" type="button" disabled={stepIndex === 0}
                onClick={() => onStepChange(stepIndex - 1)}>Back</button>
              <button className="button button-primary" type="button" onClick={() => {
                if (lastStep) dialogRef.current.close();
                else onStepChange(stepIndex + 1);
              }}>
                {lastStep ? "Done" : "Next"}
                {!lastStep && <Icon name="arrow" />}
              </button>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
