import { useMotionValue, useReducedMotion } from "motion/react";
import type { RefObject } from "react";
import { AT_REST, dockPositions } from "./dock-magnify";

type Options = { magnify: number; reach: number; vertical: boolean };

/** Grows the items near one spot, and puts them back. */
export function useDockGrowth(
  dock: RefObject<HTMLElement | null>,
  { magnify, reach, vertical }: Options,
) {
  const reducedMotion = useReducedMotion();
  const positions = useMotionValue(AT_REST);

  /** Grows the items near `position`, in pixels from the dock's start edge. */
  function growAt(position: number) {
    if (!dock.current || reducedMotion) return;
    positions.set(
      dockPositions(dock.current, position, magnify, reach, vertical),
    );
  }

  /** Grows the item with keyboard focus. Returns false if there is none. */
  function growAtFocus() {
    // Only keyboard focus. A mouse click also focuses an item, but then the
    // pointer is already doing the growing.
    const focused = dock.current?.querySelector<HTMLElement>(
      "[data-dock-control]:focus-visible",
    );
    const part = focused?.closest<HTMLElement>("[data-dock-part]");
    if (!part) return false;
    // The middle of the item, as if the pointer were right on it.
    if (vertical) growAt(part.offsetTop + part.offsetHeight / 2);
    else growAt(part.offsetLeft + part.offsetWidth / 2);
    return true;
  }

  /** Back to normal size, also for the item with keyboard focus. */
  function resetAll() {
    positions.set(AT_REST);
  }

  /** Back to normal size, unless an item has keyboard focus. */
  function resetSizes() {
    if (!growAtFocus()) resetAll();
  }

  return { positions, growAt, growAtFocus, resetAll, resetSizes };
}
