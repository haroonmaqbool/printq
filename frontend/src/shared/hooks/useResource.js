// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Hook that loads data from the API. With poll: true it loads again every 5 seconds,
// so new orders and status changes show up without refreshing the page.

import { useEffect, useState } from "react";
import { useAuth } from "../session/useAuth.js";

export function useResource(path, { poll = false, delay = 0, postJson } = {}) {
  const { request } = useAuth();
  // key says which request the saved data belongs to
  const key = path + " " + (postJson ?? "");
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const [version, setVersion] = useState(0); // reload() adds 1, which loads again

  useEffect(() => {
    if (!path) return;
    let stopped = false; // set when the page closes, so we ignore late answers

    async function load() {
      const options = postJson ? { method: "POST", body: JSON.parse(postJson) } : {};
      try {
        const data = await request(path, options);
        if (!stopped) setResult({ key, data, error: null });
      } catch (error) {
        // keep the last data on screen if a refresh fails
        if (!stopped) setResult((old) => ({ key, data: old.key === key ? old.data : null, error }));
      }
    }

    const first = setTimeout(load, delay);
    const repeat = poll ? setInterval(load, 5000) : null;
    return () => {
      stopped = true;
      clearTimeout(first);
      clearInterval(repeat);
    };
  }, [key, path, postJson, poll, delay, version, request]);

  const current = result.key === key; // false until the data for this path has arrived
  return {
    data: current ? result.data : null,
    error: current ? result.error : null,
    loading: Boolean(path) && !current,
    reload: () => setVersion((value) => value + 1),
    update: (change) => setResult((old) => (old.data === null ? old : { ...old, data: change(old.data) })),
  };
}
