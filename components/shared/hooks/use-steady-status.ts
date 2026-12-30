import { useEffect, useRef, useState } from "react";

// A task faster than the delay never shows a spinner. A spinner that does show
// stays long enough to be seen.
const SPINNER_DELAY = 150;
const SPINNER_MINIMUM = 400;

/**
 * Smooths a status that goes idle, pending, then success or error. Holds back
 * a spinner that would only flash, and keeps a shown one readable. A retry
 * (error to pending) shows the spinner at once.
 */
export function useSteadyStatus<Status extends string>(status: Status) {
  const [steady, setSteady] = useState(status);
  const spinnerShownAt = useRef(0);

  useEffect(() => {
    if (status === steady) return;

    let wait = 0;
    if (status === "pending") wait = steady === "error" ? 0 : SPINNER_DELAY;
    else if (steady === "pending") {
      // Never below 0: browsers can turn a very large negative wait, such as for
      // a task that was running from the start, into days.
      const left = spinnerShownAt.current + SPINNER_MINIMUM - Date.now();
      wait = Math.max(0, left);
    }

    const timer = setTimeout(() => {
      if (status === "pending") spinnerShownAt.current = Date.now();
      setSteady(status);
    }, wait);
    return () => clearTimeout(timer);
  }, [status, steady]);

  // Only changes into or out of pending wait. Others show in the same render.
  return status === "pending" || steady === "pending" ? steady : status;
}
