import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { rowsIn } from "./notification-focus";

/**
 * Keeps the rows people see in the same spot when new ones arrive above them,
 * so nobody presses the wrong row. `arrived` counts the new ones out of view.
 *
 * At the top of the list, new rows push the others down instead, unless a mouse
 * or finger is on the list. `joined` counts those.
 */
export function useArrivedRows(
  scroller: RefObject<HTMLElement | null>,
  ids: string[],
) {
  const [arrived, setArrived] = useState(0);
  const [joined, setJoined] = useState(0);
  const isPointedAt = useRef(false);
  const seen = useRef<Set<string>>(undefined);
  // How far each row was from the top of the list after the last render.
  const tops = useRef(new Map<string, number>());

  // Before the browser paints, so the rows never jump. After every render,
  // because a row can also change height, such as when its buttons go.
  useLayoutEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const rows = rowsIn(element);
    const now = new Map(
      ids.map((id, index) => [id, topIn(element, rows[index])]),
    );

    // How many rows are above the first one people already had. Those are new.
    // Rows that Undo brings back were seen before, so they don't count.
    const firstSeen = ids.findIndex((id) => seen.current?.has(id));
    const isNew = seen.current && firstSeen > 0;
    const id = ids[firstSeen];
    const isAtTop = element.scrollTop === 0;
    if (isNew && isAtTop && !isPointedAt.current) {
      setJoined((count) => count + firstSeen);
    } else if (isNew && id !== undefined) {
      // The new rows pushed this one down. Scrolling down by the same distance
      // puts it back where it was on the screen.
      const top = now.get(id) ?? 0;
      element.scrollTop += top - (tops.current.get(id) ?? top);
      // A short list has nothing to scroll, so the new rows just show.
      if (element.scrollTop > 0) setArrived((count) => count + firstSeen);
    }

    seen.current = new Set([...(seen.current ?? []), ...ids]);
    tops.current = now;
  });

  return {
    arrived,
    joined,
    /** For the list. */
    listProps: {
      onScroll: () => {
        // Almost at the top is close enough: the new rows are in view.
        const top = scroller.current?.scrollTop ?? 0;
        if (arrived > 0 && top < 8) setArrived(0);
      },
      onPointerEnter: () => {
        isPointedAt.current = true;
      },
      onPointerLeave: () => {
        isPointedAt.current = false;
      },
    },
  };
}

/** Where a row is in the list. `offsetTop` leaves out animations that still run. */
function topIn(list: HTMLElement, row: Element | undefined) {
  let top = 0;
  let element = row as HTMLElement | null | undefined;
  while (element && element !== list) {
    top += element.offsetTop;
    element = element.offsetParent as HTMLElement | null;
  }
  return top;
}
