import {
  type FocusEvent,
  type RefObject,
  useLayoutEffect,
  useRef,
} from "react";
import { focusRow, rowsIn } from "./notification-focus";

/**
 * Finds a new place for focus when the button that had it goes away, such as
 * Accept after an answer, or "Load older" after the last page. The browser
 * would leave focus on the page behind, and Up and Down would stop working.
 */
export function useKeepFocus(panel: RefObject<HTMLElement | null>) {
  const lastFocused = useRef<{ element: Element; row: Element | null }>(
    undefined,
  );
  // How many rows there were before, so the next one is the first new one.
  const previousRowCount = useRef(0);

  // After every render, because your app decides when a button goes.
  useLayoutEffect(() => {
    const element = panel.current;
    if (!element) return;
    const rows = rowsIn(element);
    const isFocusLost =
      document.activeElement === document.body &&
      lastFocused.current &&
      !lastFocused.current.element.isConnected;

    if (isFocusLost) {
      // Its own row. For "Load older", the first row that was just loaded.
      const row = lastFocused.current?.row ?? rows[previousRowCount.current];
      if (row?.isConnected) focusRow(row);
      else element.focus({ preventScroll: true });
    }
    previousRowCount.current = rows.length;
  });

  /** For the panel's `onFocus`. */
  return ({ target }: FocusEvent) => {
    lastFocused.current = { element: target, row: target.closest("li") };
    // The rows can show up after the first render, once the panel has its place.
    if (panel.current) previousRowCount.current = rowsIn(panel.current).length;
  };
}
