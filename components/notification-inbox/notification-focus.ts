import type { KeyboardEvent } from "react";

/**
 * Moves focus to the panel. For a button that's about to go away, so focus
 * doesn't leave the panel with it.
 */
export function focusPanel(from: Element | null) {
  from
    ?.closest<HTMLElement>("dialog > [tabindex='-1']")
    ?.focus({ preventScroll: true });
}

/** The rows in the list, without the ones that are animating out. */
export function rowsIn(list: Element) {
  return [...list.querySelectorAll("li:not([data-leaving])")];
}

/** Moves focus to the title of a row. */
export function focusRow(row: Element) {
  row.querySelector<HTMLElement>("[data-row-main]")?.focus();
}

/**
 * Moves focus from a row that's about to go to the row after it, or before it
 * for the last one. Without this, focus would leave the panel with the row.
 */
export function focusNextRow(list: HTMLElement | null) {
  if (!list) return;
  const rows = rowsIn(list);
  const current = rows.findIndex((row) => row.contains(document.activeElement));
  if (current === -1) return;

  const next = rows[current + 1] ?? rows[current - 1];
  if (next) focusRow(next);
  // That was the last one.
  else focusPanel(list);
}

/** Up and Down go from row to row, so people don't Tab through every button. */
export function moveBetweenRows(event: KeyboardEvent<HTMLElement>) {
  const { key, currentTarget: panel } = event;
  const hasModifier =
    event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
  if ((key !== "ArrowDown" && key !== "ArrowUp") || hasModifier) return;
  // A field in one of your `actions` needs the arrow keys itself.
  const from = event.target as Element;
  if (event.defaultPrevented || from.matches("input, textarea, select")) return;

  // Asks the browser if a row comes before or after the button that has focus.
  // The button's own row starts before it too, so Up has to skip that one.
  const rows = rowsIn(panel);
  const isAt = (row: Element, position: number) =>
    (from.compareDocumentPosition(row) & position) !== 0;
  const next =
    key === "ArrowDown"
      ? rows.find((row) => isAt(row, Node.DOCUMENT_POSITION_FOLLOWING))
      : rows.findLast(
          (row) =>
            isAt(row, Node.DOCUMENT_POSITION_PRECEDING) && !row.contains(from),
        );

  // Stops the browser from scrolling the list as well.
  if (rows.length > 0) event.preventDefault();
  if (!next) return;
  focusRow(next);
  next.scrollIntoView({ block: "nearest" });
}
