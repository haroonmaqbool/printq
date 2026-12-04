/*
 * Viva: Provides PDF download and the next action for one shop order.
 * The shop progresses orders from pending to printing, ready and collected. Collection requires confirmation of cash payment, and Django validates the transition.
 */

import { useAuth } from "../../shared/session/useAuth.js";
import { money } from "../../shared/lib/campus.js";
import { ErrorSummary } from "../../shared/forms/ErrorSummary.jsx";
import { useSubmission } from "../../shared/hooks/useSubmission.js";
import { ConfirmAction } from "../../shared/ui/ConfirmAction.jsx";
import { DownloadButton } from "../../shared/ui/DownloadButton.jsx";

const transitions = {
  pending: { next: "printing", label: "Start printing" },
  printing: { next: "ready", label: "Mark ready" },
  ready: { next: "collected", label: "Record collection" },
};

export function QueueOrderActions({ order, onChanged }) {
  const { request } = useAuth();
  const { error, pending, submit } = useSubmission();
  const transition = transitions[order.status];

  async function change(signal) {
    const saved = await request("/shop/orders/" + order.id + "/status/", { method: "PATCH", body: { status: transition.next }, signal });
    if (!signal.aborted) onChanged(saved);
  }

  return (
    <div className="shop-actions">
      {(order.file_name || order.handout) && <DownloadButton path={"/orders/" + order.id + "/file/"} filename={"order-" + order.id + ".pdf"} />}
      {order.status === "ready" ? (
        <ConfirmAction trigger={transition.label} title="Confirm cash collection" confirm="Confirm collection"
          message={"Confirm that the student collected the order and paid " + money(order.price) + " in cash."}
          onConfirm={change} />
      ) : transition && (
        <button className="button button-primary" type="button" disabled={pending} onClick={() => submit(change)}>
          {pending ? "Saving…" : transition.label}
        </button>
      )}
      <ErrorSummary error={error} />
    </div>
  );
}
