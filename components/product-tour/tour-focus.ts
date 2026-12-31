import { isVisible } from "./tour-target";

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, iframe, video[controls], audio[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex="-1"])';

/** Everything the Tab key can reach in an element, and the element itself if it can. */
export function focusablesIn(element: Element) {
  const all = Array.from(element.querySelectorAll<HTMLElement>(FOCUSABLE));
  if (element.matches(FOCUSABLE)) all.unshift(element as HTMLElement);
  return all.filter(isVisible);
}

/**
 * Moves focus to the next stop in `parts`, and back to the first after the
 * last. The browser can't do this by itself, because the target and the card
 * are far apart on the page.
 */
export function moveFocus(event: KeyboardEvent, parts: Element[]) {
  const stops = parts.flatMap(focusablesIn);
  if (stops.length === 0) return;
  event.preventDefault();
  // A dialog on the page may move focus with Tab as well.
  event.stopPropagation();

  const currentIndex = stops.indexOf(document.activeElement as HTMLElement);
  const direction = event.shiftKey ? -1 : 1;
  // Focus was somewhere else, so start at the first, or the last going back.
  const nextIndex =
    currentIndex === -1 ? (event.shiftKey ? -1 : 0) : currentIndex + direction;
  // `%` (remainder) goes around: with 4 stops, 4 becomes 0, the first one. Adding
  // `stops.length` first makes -1 the last one, and never a number below 0.
  stops[(nextIndex + stops.length) % stops.length]?.focus();
}

/** Whether left and right already do something here, such as in a text field or a video. */
export function usesArrowKeys(element: Element | null) {
  const owner = element?.closest(
    'input, textarea, select, video[controls], audio[controls], [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="radiogroup"], [role="tablist"], [role="menu"], [role="listbox"]',
  );
  // The tour itself can be inside a menu. The card's keys still work then.
  return Boolean(owner && !owner.querySelector("[data-tour-layer]"));
}
