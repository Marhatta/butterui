import { type RefObject, useRef } from "react";
import { endOf } from "./follow-tail-position";
import { newestRow } from "./follow-tail-rows";

/** The space above a long row when following stops there, in pixels. */
const ABOVE = 16;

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
  const passed = useRef(new WeakSet<HTMLElement>());

  /** The furthest it may scroll. Without a long row, that's the end. */
  function limit() {
    const scroller = scrollerRef.current;
    if (!scroller) return 0;
    const end = endOf(scroller);
    const row = enabled && content ? newestRow(content) : null;
    if (!row || !content || passed.current.has(row)) return end;
    // The start of a short row is past the end, so the end wins. Once the row is
    // taller than the box, its start comes first.
    return Math.min(end, startOf(row, content));
  }

  /** People are at the end now. If the newest row is long, they passed it. */
  function pass() {
    const scroller = scrollerRef.current;
    const row = content && newestRow(content);
    if (!scroller || !row) return;
    if (startOf(row, content) < endOf(scroller)) passed.current.add(row);
  }

  return { limit, pass };
}

/** The scroll position that shows the start of this row. */
function startOf(row: HTMLElement, content: HTMLElement) {
  return Math.max(0, content.offsetTop + row.offsetTop - ABOVE);
}
