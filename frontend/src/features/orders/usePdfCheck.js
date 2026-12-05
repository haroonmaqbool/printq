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
  const [pages, setPages] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [attempt, setAttempt] = useState(0); // retry() adds 1, which checks again

  useEffect(() => {
    setPages(null);
    setError(null);
    setLoading(false);
    if (!file) return;
    if (file.size > maxPdfSize) {
      setError(new ApiError(400, "Choose a PDF no larger than 10 MB."));
      return;
    }
    let stopped = false; // ignore the answer if another file was chosen meanwhile
    setLoading(true);
    const body = new FormData();
    body.append("file", file);
    request("/orders/check-pdf/", { method: "POST", body })
      .then((data) => { if (!stopped) setPages(data.total_pages); })
      .catch((err) => { if (!stopped) setError(err); })
      .finally(() => { if (!stopped) setLoading(false); });
    return () => { stopped = true; };
  }, [file, attempt, request]);

  return { pages, error, loading, retry: () => setAttempt((value) => value + 1) };
}
