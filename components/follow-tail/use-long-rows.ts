import { type RefObject, useRef } from "react";
import { scrollEndOf } from "./follow-tail-position";
import { newestRow } from "./follow-tail-rows";

/** The space above a long row when following stops there, in pixels. */
const SPACE_ABOVE_ROW = 16;

/**
 * Finds where to stop when the newest row gets taller than the box, so people
 * can read it from its start.
 */
export function useLongRows(
  scrollerRef: RefObject<HTMLElement | null>,
  content: HTMLElement | null,
  enabled: boolean,
) {
  // Long rows that people went to the end of. Following doesn't stop at them
  // again, or the pill would do nothing.
  const passedRows = useRef(new WeakSet<HTMLElement>());

  /** The furthest it may scroll. Without a long row, that's the end. */
  function getFurthestPosition() {
    const scroller = scrollerRef.current;
    if (!scroller) return 0;
    const end = scrollEndOf(scroller);
    const row = enabled && content ? newestRow(content) : null;
    if (!row || !content || passedRows.current.has(row)) return end;
    // The start of a short row is past the end, so the end wins. Once the row is
    // taller than the box, its start comes first.
    return Math.min(end, rowStartPosition(row, content));
  }

  /** People are at the end now. If the newest row is long, they passed it. */
  function markPassed() {
    const scroller = scrollerRef.current;
    const row = content && newestRow(content);
    if (!scroller || !row) return;
    if (rowStartPosition(row, content) < scrollEndOf(scroller))
      passedRows.current.add(row);
  }

  return { getFurthestPosition, markPassed };
}

/** The scroll position that shows the start of this row. */
function rowStartPosition(row: HTMLElement, content: HTMLElement) {
  return Math.max(0, content.offsetTop + row.offsetTop - SPACE_ABOVE_ROW);
}
