import { useEffect, useRef } from "react";

// Long enough to read "All done" and press an action such as View.
const DISMISS_DELAY = 5000;

/**
 * Clears the tray a while after every task is done or canceled. The wait starts over
 * while people point at it or move focus into it, so nobody loses it while
 * reading. It never runs when something failed: that's done in `ready`.
 */
export function useAutoDismiss({
  enabled,
  ready,
  held,
  dismiss,
}: {
  enabled: boolean;
  /** Everything finished and nothing failed. */
  ready: boolean;
  /** People are pointing at the tray or have focus in it. */
  held: boolean;
  dismiss: () => void;
}) {
  // Always the newest function, so the timer below doesn't restart on every render.
  const latest = useRef(dismiss);
  latest.current = dismiss;

  useEffect(() => {
    if (!enabled || !ready || held) return;
    const timer = setTimeout(() => latest.current(), DISMISS_DELAY);
    return () => clearTimeout(timer);
  }, [enabled, ready, held]);
}
