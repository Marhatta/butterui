import { useReducedMotion } from "motion/react";
import { useRef } from "react";
import { isCounted } from "./follow-tail-rows";

/** How long a new row takes to fade in, in milliseconds. */
const FADE_DURATION = 250;

/** More rows than this at once just appear, such as a page of messages. */
const MAX_FADING_ROWS = 3;

/**
 * Fades new rows in at the end. The scroll moves them up at the same time, so
 * they don't move by themselves.
 */
export function useRowEntrance(content: HTMLElement | null) {
  const reducedMotion = useReducedMotion();
  const lastEntranceTime = useRef(Number.NEGATIVE_INFINITY);

  /** Call it with the rows that were just added. */
  function fadeInRows(addedRows: Node[]) {
    const rows = content ? rowsAtEnd(content, new Set(addedRows)) : [];
    if (rows.length === 0) return;

    // In a fast log, the newest lines would never be fully visible.
    const now = performance.now();
    const isFast = now - lastEntranceTime.current < FADE_DURATION * 2;
    lastEntranceTime.current = now;
    if (reducedMotion || isFast || rows.length > MAX_FADING_ROWS) return;

    for (const row of rows) {
      // Rows with a CSS animation of their own keep it. Test tools such as
      // jsdom can't animate.
      if (!row.animate || row.getAnimations().length > 0) continue;
      // With no end value, it stops at the row's own opacity.
      const startFrame = { opacity: 0, offset: 0 };
      row.animate([startFrame], {
        duration: FADE_DURATION,
        easing: "ease-out",
      });
    }
  }

  return fadeInRows;
}

/** The added rows that nothing older comes after. Rows loaded above are not. */
function rowsAtEnd(content: HTMLElement, addedRows: Set<Node>) {
  const rows: HTMLElement[] = [];
  let row = content.lastElementChild;
  while (row) {
    if (addedRows.has(row)) {
      if (row instanceof HTMLElement) rows.push(row);
    } else if (isCounted(row)) {
      break;
    }
    row = row.previousElementSibling;
  }
  return rows;
}
