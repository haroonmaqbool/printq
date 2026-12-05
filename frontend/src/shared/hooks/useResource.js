// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Hook that loads data from the API for a page. With poll: true it loads again
// every 5 seconds, so new orders and status changes show up without a refresh.

import { useEffect, useState } from "react";
import { useAuth } from "../session/useAuth.js";

export function useResource(path, { poll = false } = {}) {
  const { request } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0); // reload() adds 1, which loads again

  useEffect(() => {
    setData(null);
    setError(null);
    if (!path) return;
    let stopped = false; // set when the page closes, so late answers are ignored

    async function load() {
      try {
        const result = await request(path);
        if (!stopped) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (!stopped) setError(err);
      }
    }

    load();
    const timer = poll ? setInterval(load, 5000) : null;
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [path, poll, version, request]);

  return { data, error, reload: () => setVersion((value) => value + 1) };
}
