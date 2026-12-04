/*
 * Viva: Loads authenticated data and provides loading, error, retry and optional polling states.
 * It cancels stale requests, pauses polling when the document is hidden and avoids overlapping requests for the same resource.
 */

import { useEffect, useState } from "react";
import { useAuth } from "../session/useAuth.js";

export function useResource(path, { poll = false, delay = 0, postJson } = {}) {
  const { request } = useAuth();
  const [version, setVersion] = useState(0);
  const key = JSON.stringify([path, postJson]);
  const [state, setState] = useState({ key: null, data: null, error: null, loading: true });

  useEffect(() => {
    if (!path) return;
    let stopped = false;
    let resumeImmediately = false;
    let timer;
    let active;

    async function load() {
      if (stopped || active || (poll && document.hidden)) return;
      const controller = new AbortController();
      active = controller;
      try {
        const options = { signal: controller.signal };
        if (postJson !== undefined) {
          options.method = "POST";
          options.body = JSON.parse(postJson);
        }
        const data = await request(path, options);
        if (!controller.signal.aborted) setState({ key, version, data, error: null, loading: false });
      } catch (error) {
        if (!controller.signal.aborted) {
          const inaccessible = error.status === 403 || error.status === 404;
          setState((current) => ({
            key, version, data: current.key === key && !inaccessible ? current.data : null, error, loading: false,
          }));
        }
      } finally {
        active = null;
        if (poll && !stopped && !document.hidden) {
          timer = window.setTimeout(load, resumeImmediately ? 0 : 5000);
        }
        resumeImmediately = false;
      }
    }

    function onVisibility() {
      clearTimeout(timer);
      if (document.hidden) active?.abort();
      else if (active) resumeImmediately = true;
      else load();
    }

    timer = window.setTimeout(load, delay);
    if (poll) document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopped = true;
      clearTimeout(timer);
      active?.abort();
      if (poll) document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [path, key, postJson, poll, delay, version, request]);

  const current = state.key === key ? state : { data: null, error: null, loading: Boolean(path) };
  return {
    ...current,
    loading: current.loading || (current.data === null && Boolean(path) && current.version !== version),
    reload: () => setVersion((value) => value + 1),
    update: (transform) => setState((previous) => previous.key === key && previous.data !== null
      ? { ...previous, data: transform(previous.data) } : previous),
  };
}
