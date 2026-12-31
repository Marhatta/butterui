import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { scrollPositionFor } from "./follow-tail-position";

/** Keeps the "New" line above the first new row. */
export function useDivider(content: HTMLElement | null, enabled: boolean) {
  const dividerRef = useRef<HTMLDivElement>(null);
  const [markedRow, setMarkedRow] = useState<HTMLElement | null>(null);
  const firstNewRow = enabled ? markedRow : null;

  // Whether people are done with the line, so the next new row gets a new one.
  const isExpired = useRef(true);
  function expire() {
    isExpired.current = true;
  }

  /** Puts the line above this row, unless there is one they still need. */
  function markFirstNew(newRow: HTMLElement) {
    if (firstNewRow && !isExpired.current) return;
    isExpired.current = false;
    setMarkedRow(newRow);
  }

  function removeDivider() {
    setMarkedRow(null);
  }

  // Rows can also arrive while people look at another tab.
  useEffect(() => {
    const expireWhenHidden = () => {
      if (document.hidden) isExpired.current = true;
    };
    document.addEventListener("visibilitychange", expireWhenHidden);
    return () =>
      document.removeEventListener("visibilitychange", expireWhenHidden);
  }, []);

  /** Where to scroll so that people see the line, or null without one. */
  function getScrollPosition() {
    if (!content || firstNewRow?.parentElement !== content) return null;
    return scrollPositionFor(middleOfSpaceAbove(firstNewRow), content);
  }

  // The line isn't one of the rows, so it can't move with them by itself. This
  // sets its position directly, because a render could come a frame too late.
  function updatePosition() {
    const line = dividerRef.current;
    if (!line || !content || !firstNewRow) return;
    if (firstNewRow.parentElement !== content) return setMarkedRow(null);
    line.style.top = `${content.offsetTop + middleOfSpaceAbove(firstNewRow)}px`;
  }

  // Makes room for the line. The styles are in `FollowTailContent`.
  useLayoutEffect(() => {
    firstNewRow?.setAttribute("data-first-new", "");
    return () => firstNewRow?.removeAttribute("data-first-new");
  }, [firstNewRow]);

  // After every render, because any of them can move the row.
  useLayoutEffect(updatePosition);

  return {
    dividerRef,
    firstNewRow,
    markFirstNew,
    expire,
    removeDivider,
    getScrollPosition,
    updatePosition,
  };
}

/** The middle of the space above a row, from the top of the content. */
function middleOfSpaceAbove(row: HTMLElement) {
  const previousRow = row.previousElementSibling;
  const previousRowBottom =
    previousRow instanceof HTMLElement
      ? previousRow.offsetTop + previousRow.offsetHeight
      : 0;
  return (previousRowBottom + row.offsetTop) / 2;
}
