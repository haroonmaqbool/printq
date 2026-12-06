// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Hook that loads data from the API for a page. With poll: true it loads again
// every 5 seconds, so new orders and status changes show up without a refresh.

import { useEffect, useState } from "react";
import { useAuth } from "../session/useAuth.js";

export function useResource(path, { poll = false } = {}) {
  const { request } = useAuth();
  const [result, setResult] = useState(null);
  const [version, setVersion] = useState(0); // reload() adds 1, which loads again

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    let timer;

    async function load() {
      try {
        const data = await request(path, { signal: controller.signal });
        if (!controller.signal.aborted) setResult({ path, request, data, error: null });
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult((previous) => ({
            path, request, error,
            data: previous?.path === path && previous.request === request ? previous.data : null,
          }));
        }
      } finally {
        if (poll && !controller.signal.aborted) timer = setTimeout(load, 5000);
      }
    }

    load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [path, poll, version, request]);

  const current = result?.path === path && result.request === request ? result : null;
  return { data: current?.data ?? null, error: current?.error ?? null, reload: () => setVersion((value) => value + 1) };
}
