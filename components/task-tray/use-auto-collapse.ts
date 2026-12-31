import { type RefObject, useEffect, useRef } from "react";
import type { TaskCounts } from "./task-tray-types";

// Long enough to see that everything finished, short enough not to get in the way.
const COLLAPSE_DELAY = 2000;

type Options = {
  enabled: boolean;
  tray: RefObject<HTMLElement | null>;
  counts: TaskCounts;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
};

/**
 * Opens the tray when work starts again, and closes it a moment after
 * everything finishes. A failure keeps it open, because someone needs to see
 * it. Calls `setOpen`, so your own `onOpenChange` hears about it too.
 */
export function useAutoCollapse(options: Options) {
  const { enabled, counts } = options;
  const isBusy = counts.queued + counts.pending + counts.paused > 0;
  const wasBusy = useRef(isBusy);
  // Always the newest values, so the effect below only reacts to `isBusy`.
  const latest = useRef(options);
  latest.current = options;

  useEffect(() => {
    const hasChanged = wasBusy.current !== isBusy;
    wasBusy.current = isBusy;
    if (!enabled || !hasChanged) return;

    if (isBusy) {
      if (!latest.current.isOpen) latest.current.setOpen(true);
      return;
    }

    if (latest.current.counts.error > 0) return;
    const timer = setTimeout(() => {
      const { isOpen, setOpen, tray } = latest.current;
      // A list that closed under someone's focus would lose their place.
      if (isOpen && !isListFocused(tray.current)) setOpen(false);
    }, COLLAPSE_DELAY);
    return () => clearTimeout(timer);
  }, [isBusy, enabled]);
}

function isListFocused(tray: HTMLElement | null) {
  const list = tray?.querySelector("[data-tray-list]");
  return list?.contains(document.activeElement) ?? false;
}
