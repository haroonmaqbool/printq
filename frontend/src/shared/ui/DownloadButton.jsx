/*
 * Viva: Provides a common Download PDF button for orders, handouts and shop batches.
 * The request goes through session authentication, and download failures are shown to the user.
 */

import { useAuth } from "../session/useAuth.js";
import { useSubmission } from "../hooks/useSubmission.js";
import { savePdf } from "../lib/savePdf.js";
import { ErrorSummary } from "../forms/ErrorSummary.jsx";

export function DownloadButton({ path, filename }) {
  const { request } = useAuth();
  const { error, pending, submit } = useSubmission();
  return (
    <div>
      <button type="button" className="button button-outline" disabled={pending}
        onClick={() => submit((signal) => savePdf(request, path, filename, signal))}>
        {pending ? "Downloading…" : "Download PDF"}
      </button>
      <ErrorSummary error={error} />
    </div>
  );
}
