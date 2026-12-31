import { useEffect, useRef } from "react";

/**
 * Keeps the newest version of a value, for a listener or a timer that starts
 * once and runs later. Without this it would use the value from when it started.
 */
export function useLatest<Value>(value: Value) {
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  });
  return latest;
}
