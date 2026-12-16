import { useEffect, useRef } from "react";

// Long enough to see that everything finished, short enough not to get in the way.
const COLLAPSE_DELAY = 2000;

/**
 * Opens the tray when work starts again, and closes it a moment after
 * everything finishes. A failure keeps it open, because someone needs to see
 * it. Calls `setOpen`, so your own `onOpenChange` hears about it too.
 */
export function useAutoCollapse({
  enabled,
  busy,
  failed,
  open,
  setOpen,
  inUse,
}: {
  enabled: boolean;
  busy: boolean;
  failed: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** True while someone's focus is in the list, which then stays open. */
  inUse: () => boolean;
}) {
  const wasBusy = useRef(busy);
  // Always the newest values, so the effect below only reacts to `busy`.
  const latest = useRef({ failed, open, setOpen, inUse });
  latest.current = { failed, open, setOpen, inUse };

  useEffect(() => {
    const before = wasBusy.current;
    wasBusy.current = busy;
    if (!enabled || before === busy) return;

    if (busy) {
      if (!latest.current.open) latest.current.setOpen(true);
      return;
    }

    if (latest.current.failed) return;
    const timer = setTimeout(() => {
      const { open, setOpen, inUse } = latest.current;
      if (open && !inUse()) setOpen(false);
    }, COLLAPSE_DELAY);
    return () => clearTimeout(timer);
  }, [busy, enabled]);
}
