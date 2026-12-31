import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { rowsIn } from "./notification-focus";

/**
 * Keeps the rows people see in the same spot when new ones arrive above them,
 * so nobody presses the wrong row. `newAboveCount` counts the new ones out of view.
 *
 * At the top of the list, new rows push the others down instead, unless a mouse
 * or finger is on the list. `newInViewCount` counts those.
 */
export function useArrivedRows(
  scroller: RefObject<HTMLElement | null>,
  ids: string[],
) {
  const [newAboveCount, setNewAboveCount] = useState(0);
  const [newInViewCount, setNewInViewCount] = useState(0);
  const isPointedAt = useRef(false);
  const seenIds = useRef<Set<string>>(undefined);
  // How far each row was from the top of the list after the last render.
  const previousTops = useRef(new Map<string, number>());

  // Before the browser paints, so the rows never jump. After every render,
  // because a row can also change height, such as when its buttons go.
  useLayoutEffect(() => {
    const list = scroller.current;
    if (!list) return;
    const rows = rowsIn(list);
    const currentTops = new Map(
      ids.map((id, index) => [id, rowTopIn(list, rows[index])]),
    );

    // How many rows are above the first one people already had. Those are new.
    // Rows that Undo brings back were seen before, so they don't count.
    const firstSeenIndex = ids.findIndex((id) => seenIds.current?.has(id));
    const hasNewRows = seenIds.current && firstSeenIndex > 0;
    const firstSeenId = ids[firstSeenIndex];
    const isAtTop = list.scrollTop === 0;
    if (hasNewRows && isAtTop && !isPointedAt.current) {
      setNewInViewCount((count) => count + firstSeenIndex);
    } else if (hasNewRows && firstSeenId !== undefined) {
      // The new rows pushed this one down. Scrolling down by the same distance
      // puts it back where it was on the screen.
      const currentTop = currentTops.get(firstSeenId) ?? 0;
      list.scrollTop +=
        currentTop - (previousTops.current.get(firstSeenId) ?? currentTop);
      // A short list has nothing to scroll, so the new rows just show.
      if (list.scrollTop > 0)
        setNewAboveCount((count) => count + firstSeenIndex);
    }

    seenIds.current = new Set([...(seenIds.current ?? []), ...ids]);
    previousTops.current = currentTops;
  });

  return {
    newAboveCount,
    newInViewCount,
    /** For the list. */
    listProps: {
      onScroll: () => {
        // Almost at the top is close enough: the new rows are in view.
        const top = scroller.current?.scrollTop ?? 0;
        if (newAboveCount > 0 && top < 8) setNewAboveCount(0);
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
function rowTopIn(list: HTMLElement, row: Element | undefined) {
  let top = 0;
  let element = row as HTMLElement | null | undefined;
  while (element && element !== list) {
    top += element.offsetTop;
    element = element.offsetParent as HTMLElement | null;
  }
  return top;
}
