import { type RefObject, useCallback, useRef } from "react";
import { isAtEnd } from "./follow-tail-position";

type Row = { element: HTMLElement; top: number };

/**
 * Keeps what people are looking at in the same spot when rows above it change.
 * Older messages load above it, a log drops its oldest lines, or an image
 * finishes loading and gets taller.
 *
 * Browsers can do this themselves, but not Safari before version 27, and none
 * do it at the very top, which is where older messages usually load. So the
 * scroller turns the browser's version off and uses this one everywhere.
 */
export function useKeepPlace(
  scrollerRef: RefObject<HTMLElement | null>,
  content: HTMLElement | null,
) {
  /** The last known scroll position, and the rows in view there. */
  const place = useRef<{ top: number; rows: Row[] }>({ top: 0, rows: [] });

  /** Notes where people are. Call it after every scroll. */
  const remember = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !content) return;
    place.current = {
      top: scroller.scrollTop,
      rows: rowsInView(scroller, content),
    };
  }, [scrollerRef, content]);

  /**
   * Puts people back where they were. Call it after the content changes.
   * Returns how many pixels were added above them.
   */
  const restore = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return 0;
    const { top, rows } = place.current;

    // The first row in view may be gone, such as an old log line. Then the next
    // one that's still there shows how far things moved.
    const row = rows.find(({ element }) => element.parentElement === content);
    // Its distance from the start of the content now, minus what it was before.
    const moved = row ? row.element.offsetTop - row.top : 0;
    // When content gets shorter, the browser may have moved people up to the
    // new end already. Then the last known position is the one to count from.
    const from = isAtEnd(scroller) ? top : scroller.scrollTop;
    if (moved) scroller.scrollTop = from + moved;
    remember();
    return moved;
  }, [scrollerRef, content, remember]);

  return { place, remember, restore };
}

function rowsInView(scroller: HTMLElement, content: HTMLElement) {
  // The edges of what people see, counted from the start of the content, as
  // the rows are.
  const top = scroller.scrollTop - content.offsetTop;
  const bottom = top + scroller.clientHeight;
  const all = content.children;

  // Rows are in order, so checking the middle one each time rules out half of
  // the rest. A log with thousands of rows takes about ten checks this way.
  let from = 0;
  let to = all.length;
  while (from < to) {
    const middle = Math.floor((from + to) / 2);
    const row = all[middle];
    // `offsetTop` ignores transforms, so a row that slides in doesn't count
    // as one that moved.
    if (row instanceof HTMLElement && row.offsetTop + row.offsetHeight <= top) {
      from = middle + 1;
    } else {
      to = middle;
    }
  }

  const rows: Row[] = [];
  for (let index = from; index < all.length; index++) {
    const element = all[index];
    if (!(element instanceof HTMLElement)) continue;
    if (element.offsetTop > bottom) break;
    rows.push({ element, top: element.offsetTop });
  }
  return rows;
}
