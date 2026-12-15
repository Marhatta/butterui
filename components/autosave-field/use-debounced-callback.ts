import { useEffect, useRef, useState } from "react";

/**
 * Returns a version of `callback` that waits until calls stop for `delay`
 * milliseconds, then runs once with the last arguments.
 *
 *   const save = useDebouncedCallback((text: string) => api.save(text), 800);
 *   save("a"); save("ab"); // only "ab" is saved, 800ms after the last call
 *   save.flush();          // run the waiting call now instead of waiting
 *
 * A waiting call also runs when the component unmounts, so nothing is lost.
 */
export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay: number,
) {
  // Always call the newest callback and delay, without making a new function.
  const latest = useRef({ callback, delay });
  useEffect(() => {
    latest.current = { callback, delay };
  });

  const [debounced] = useState(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let waiting: Args | null = null;

    function flush() {
      clearTimeout(timer);
      if (waiting === null) return;
      const args = waiting;
      waiting = null;
      latest.current.callback(...args);
    }

    function call(...args: Args) {
      waiting = args;
      clearTimeout(timer);
      timer = setTimeout(flush, latest.current.delay);
    }

    return Object.assign(call, { flush });
  });

  useEffect(() => debounced.flush, [debounced]);

  return debounced;
}
