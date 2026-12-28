import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { positionOf } from "./follow-tail-position";

/** Keeps the "New" line above the first new row. */
export function useDivider(content: HTMLElement | null, enabled: boolean) {
  const dividerRef = useRef<HTMLDivElement>(null);
  const [marked, setRow] = useState<HTMLElement | null>(null);
  const row = enabled ? marked : null;

  // Whether people are done with the line, so the next new row gets a new one.
  const isOld = useRef(true);
  const expire = useCallback(() => {
    isOld.current = true;
  }, []);

  /** Puts the line above this row, unless there is one they still need. */
  const mark = useCallback(
    (firstNew: HTMLElement) => {
      if (row && !isOld.current) return;
      isOld.current = false;
      setRow(firstNew);
    },
    [row],
  );

  const clear = useCallback(() => setRow(null), []);

  // Rows can also arrive while people look at another tab.
  useEffect(() => {
    const onChange = () => document.hidden && expire();
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [expire]);

  /** Where to scroll so that people see the line, or null without one. */
  const target = useCallback(() => {
    if (!content || row?.parentElement !== content) return null;
    return positionOf(lineAbove(row), content);
  }, [content, row]);

  // The line isn't one of the rows, so it can't move with them by itself. This
  // sets its position directly, because a render could come a frame too late.
  const position = useCallback(() => {
    const line = dividerRef.current;
    if (!line || !content || !row) return;
    if (row.parentElement !== content) return setRow(null);
    line.style.top = `${content.offsetTop + lineAbove(row)}px`;
  }, [content, row]);

  // Makes room for the line. The styles are in `FollowTailContent`.
  useLayoutEffect(() => {
    row?.setAttribute("data-first-new", "");
    return () => row?.removeAttribute("data-first-new");
  }, [row]);

  // After every render, because any of them can move the row.
  useLayoutEffect(position);

  return {
    dividerRef,
    row,
    mark,
    expire,
    clear,
    target,
    position,
  };
}

/** The middle of the space above a row, from the top of the content. */
function lineAbove(row: HTMLElement) {
  const before = row.previousElementSibling;
  const end =
    before instanceof HTMLElement ? before.offsetTop + before.offsetHeight : 0;
  return (end + row.offsetTop) / 2;
}
