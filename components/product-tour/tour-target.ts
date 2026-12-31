import { safely } from "./tour-safely";
import type { TourTarget } from "./tour-types";

/**
 * The element a step points at, or null while it isn't on the screen. If a
 * selector matches several, the first one people can see wins, such as the
 * phone or the desktop copy of a menu.
 */
export function findTarget(target: TourTarget): Element | null {
  // Fails on a selector that isn't valid, such as "#1".
  const found = safely<(Element | null)[]>(
    () =>
      typeof target === "function"
        ? [target()]
        : Array.from(document.querySelectorAll(target)),
    [],
  );
  return found.find((element) => element && isVisible(element)) ?? null;
}

export function isVisible(element: Element) {
  return (
    element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility !== "hidden"
  );
}

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const FIELD = "input, textarea, select";

/** The target itself if it's a field, or the first field inside it. */
export function findField(target: Element) {
  return target.matches(FIELD)
    ? (target as Field)
    : target.querySelector<Field>(FIELD);
}
