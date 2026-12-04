// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Button that asks to confirm first (cancel, delete, collected).

import { useRef } from "react";
import { useSubmission } from "../hooks/useSubmission.js";
import { ErrorSummary } from "../forms/ErrorSummary.jsx";

export function ConfirmAction({ trigger, title, message, confirm, onConfirm, danger = false }) {
  const dialog = useRef(null);
  const triggerRef = useRef(null);
  const { error, pending, setError, submit } = useSubmission();
  function open() {
    setError(null);
    dialog.current.showModal();
  }
  return (
    <>
      <button type="button" className={danger ? "button button-danger-outline" : "button button-primary"}
        ref={triggerRef} onClick={open}>{trigger}</button>
      <dialog className="workspace-dialog" aria-label={title} ref={dialog}
        onCancel={(event) => { if (pending) event.preventDefault(); }}
        onClose={() => triggerRef.current?.focus()}>
        <h2>{title}</h2><p>{message}</p>
        <ErrorSummary error={error} />
        <div className="workspace-actions">
          <button type="button" className="button button-outline" autoFocus disabled={pending}
            onClick={() => dialog.current.close()}>Go back</button>
          <button type="button" className={danger ? "button button-danger" : "button button-primary"} disabled={pending}
            onClick={() => submit(async (signal) => {
              await onConfirm(signal);
              if (!signal.aborted) dialog.current?.close();
            })}>{pending ? "Saving…" : confirm}</button>
        </div>
      </dialog>
    </>
  );
}
