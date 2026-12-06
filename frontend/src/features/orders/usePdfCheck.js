// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Sends the chosen PDF to Django to get its page count.

import { useEffect, useState } from "react";
import { ApiError } from "../../shared/api/client.js";
import { useAuth } from "../../shared/session/useAuth.js";

const maxPdfSize = 10 * 1024 * 1024; // 10 MB, same limit as Django

export function usePdfCheck(file) {
  const { request } = useAuth();
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0); // retry() adds 1, which checks again

  useEffect(() => {
    if (!file) return;
    if (file.size > maxPdfSize) {
      setResult({ file, attempt, error: new ApiError(400, "Choose a PDF no larger than 10 MB.") });
      return;
    }
    const controller = new AbortController();
    const body = new FormData();
    body.append("file", file);
    request("/orders/check-pdf/", { method: "POST", body, signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ file, attempt, pages: data.total_pages });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ file, attempt, error });
      });
    return () => controller.abort();
  }, [file, attempt, request]);

  const current = result?.file === file && result.attempt === attempt ? result : null;
  return {
    pages: current?.pages ?? null,
    error: current?.error ?? null,
    loading: Boolean(file && !current),
    retry: () => setAttempt((value) => value + 1),
  };
}
