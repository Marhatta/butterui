import { useEffect, useRef } from "react";

// Long enough to read "All done" and press an action such as View.
const DISMISS_DELAY = 5000;

/**
 * Clears the tray a while after every task is done or canceled. The wait starts over
 * while people point at it or move focus into it, so nobody loses it while
 * reading. It never runs when something failed: that's done in `isAllDone`.
 */
export function useAutoDismiss({
  enabled,
  isAllDone,
  isInUse,
  dismiss,
}: {
  enabled: boolean;
  /** Everything finished and nothing failed. */
  isAllDone: boolean;
  /** People are pointing at the tray or have focus in it. */
  isInUse: boolean;
  dismiss: () => void;
}) {
  // Always the newest function, so the timer below doesn't restart on every render.
  const latestDismiss = useRef(dismiss);
  latestDismiss.current = dismiss;

  useEffect(() => {
    if (!enabled || !isAllDone || isInUse) return;
    const timer = setTimeout(() => latestDismiss.current(), DISMISS_DELAY);
    return () => clearTimeout(timer);
  }, [enabled, isAllDone, isInUse]);
}
