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
  const [result, setResult] = useState(null); // { file, pages } or { file, error }
  const [attempt, setAttempt] = useState(0); // retry() adds 1, which checks again

  useEffect(() => {
    if (!file || file.size > maxPdfSize) return;
    let stopped = false; // ignore the answer if another file was chosen meanwhile
    const body = new FormData();
    body.append("file", file);
    request("/orders/check-pdf/", { method: "POST", body })
      .then((data) => { if (!stopped) setResult({ file, pages: data.total_pages }); })
      .catch((error) => { if (!stopped) setResult({ file, error }); });
    return () => { stopped = true; };
  }, [file, attempt, request]);

  if (file?.size > maxPdfSize) return { error: new ApiError(400, "Choose a PDF no larger than 10 MB.") };
  const current = file && result?.file === file ? result : null;
  return { ...current, loading: Boolean(file && !current), retry: () => { setResult(null); setAttempt((value) => value + 1); } };
}
