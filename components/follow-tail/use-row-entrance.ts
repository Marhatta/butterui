import { useReducedMotion } from "motion/react";
import { useRef } from "react";
import { isCounted } from "./follow-tail-rows";

/** How long a new row takes to fade in, in milliseconds. */
const FADE_IN = 250;

/** More rows than this at once just appear, such as a page of messages. */
const MOST = 3;

/**
 * Fades new rows in at the end. The scroll moves them up at the same time, so
 * they don't move by themselves.
 */
export function useRowEntrance(content: HTMLElement | null) {
  const reducedMotion = useReducedMotion();
  const last = useRef(Number.NEGATIVE_INFINITY);

  /** Call it with the rows that were just added. */
  function enter(addedRows: Node[]) {
    const rows = content ? rowsAtEnd(content, new Set(addedRows)) : [];
    if (rows.length === 0) return;

    // In a fast log, the newest lines would never be fully visible.
    const now = performance.now();
    const isFast = now - last.current < FADE_IN * 2;
    last.current = now;
    if (reducedMotion || isFast || rows.length > MOST) return;

    for (const row of rows) {
      // Rows with a CSS animation of their own keep it. Test tools such as
      // jsdom can't animate.
      if (!row.animate || row.getAnimations().length > 0) continue;
      // With no end value, it stops at the row's own opacity.
      const start = { opacity: 0, offset: 0 };
      row.animate([start], { duration: FADE_IN, easing: "ease-out" });
    }
  }

  return enter;
}

/** The added rows that nothing older comes after. Rows loaded above are not. */
function rowsAtEnd(content: HTMLElement, added: Set<Node>) {
  const rows: HTMLElement[] = [];
  let row = content.lastElementChild;
  while (row) {
    if (added.has(row)) {
      if (row instanceof HTMLElement) rows.push(row);
    } else if (isCounted(row)) {
      break;
    }
    row = row.previousElementSibling;
  }
  return rows;
}
