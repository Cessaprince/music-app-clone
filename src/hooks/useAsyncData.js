// src/hooks/useAsyncData.js
// Two small hooks used by the pages that load data.

import { useEffect, useState } from "react";

// useAsyncData runs an async function and gives you back its three states:
//   loading (still waiting), error (it failed) and data (the answer)
// plus reload(), which runs it again (used by the "Try again" button).
//
//   const albums = useAsyncData(getFeaturedAlbums, [])
//   albums.loading / albums.error / albums.data / albums.reload()
//
// The second argument is the list of things that should make it run again when they change.
export function useAsyncData(fetcher, deps = []) {
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: null,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // "ignore" fixes a classic bug: if the component leaves the screen (or the search word changes)
    // before an old request finishes, we must not save that old answer
    let ignore = false;
    setState((previous) => ({ ...previous, loading: true, error: null }));

    fetcher()
      .then((data) => {
        if (!ignore) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (!ignore) setState({ data: null, loading: false, error });
      });

    return () => {
      ignore = true;
    };
    // the fetcher function is a new function on every render, so we only watch the values in deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  return { ...state, reload: () => setAttempt((count) => count + 1) };
}

// useDebouncedValue waits until you stop typing before it gives the new value.
// Without it, typing "burna" would send 5 requests (b, bu, bur, burn, burna).
// With a 500ms delay, it sends one request after you pause.
export function useDebouncedValue(value, delay = 500) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // typing again cancels the previous timer
  }, [value, delay]);

  return debounced;
}
