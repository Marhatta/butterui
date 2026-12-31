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
  const [steadyStatus, setSteadyStatus] = useState(status);
  const spinnerShownAt = useRef(0);

  useEffect(() => {
    if (status === steadyStatus) return;

    let waitTime = 0;
    if (status === "pending")
      waitTime = steadyStatus === "error" ? 0 : SPINNER_DELAY;
    else if (steadyStatus === "pending") {
      // Never below 0: browsers can turn a very large negative wait, such as for
      // a task that was running from the start, into days.
      const timeLeft = spinnerShownAt.current + SPINNER_MINIMUM - Date.now();
      // Never above the minimum either, in case the computer's clock was set back.
      waitTime = Math.min(SPINNER_MINIMUM, Math.max(0, timeLeft));
    }

    const timer = setTimeout(() => {
      if (status === "pending") spinnerShownAt.current = Date.now();
      setSteadyStatus(status);
    }, waitTime);
    return () => clearTimeout(timer);
  }, [status, steadyStatus]);

  // Only changes into or out of pending wait. Others show in the same render.
  return status === "pending" || steadyStatus === "pending"
    ? steadyStatus
    : status;
}
