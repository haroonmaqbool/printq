/*
 * Viva: Sends the selected PDF to Django's check-pdf endpoint before creating an order.
 * Django returns the page count without saving an order. The hook cancels old requests when a different file is selected.
 */

import { useEffect, useState } from "react";
import { ApiError } from "../../shared/api/client.js";
import { useAuth } from "../../shared/session/useAuth.js";

const maxPdfSize = 10 * 1024 * 1024;

export function usePdfCheck(file) {
  const { request } = useAuth();
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!file || file.size > maxPdfSize) return;
    const controller = new AbortController();
    const body = new FormData();
    body.append("file", file);
    request("/orders/check-pdf/", { method: "POST", body, signal: controller.signal }).then(
      (data) => { if (!controller.signal.aborted) setResult({ file, attempt, pages: data.total_pages }); },
      (error) => { if (!controller.signal.aborted) setResult({ file, attempt, error }); },
    );
    return () => controller.abort();
  }, [file, attempt, request]);
  if (file?.size > maxPdfSize) return { error: new ApiError(400, "Choose a PDF no larger than 10 MB.") };
  const current = file && result?.file === file && result.attempt === attempt ? result : null;
  return { ...current, loading: Boolean(file && !current), retry: () => setAttempt((value) => value + 1) };
}
