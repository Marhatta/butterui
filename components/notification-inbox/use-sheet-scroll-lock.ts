import { type RefObject, useEffect } from "react";

/**
 * Keeps the page behind the sheet still while the sheet is open.
 *
 * It stops the finger and the wheel, and doesn't set `overflow: hidden` on the
 * page. On an iPhone that can move the whole sheet up, with a gap below it.
 */
export function useSheetScrollLock(
  dialog: RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    const element = dialog.current;
    if (!enabled || !element) return;

    const stop = (event: TouchEvent | WheelEvent) => {
      if (isZooming(event) || !event.cancelable) return;
      if (!canScroll(event.target as Element, element)) event.preventDefault();
    };
    // React's own `onTouchMove` and `onWheel` can't stop scrolling, because
    // they're passive.
    element.addEventListener("touchmove", stop, { passive: false });
    element.addEventListener("wheel", stop, { passive: false });
    return () => {
      element.removeEventListener("touchmove", stop);
      element.removeEventListener("wheel", stop);
    };
  }, [dialog, enabled]);
}

/** Two fingers, or a page that's already zoomed in and needs one to look around. */
function isZooming(event: TouchEvent | WheelEvent) {
  const isPinch = "touches" in event ? event.touches.length > 1 : event.ctrlKey;
  return isPinch || (window.visualViewport?.scale ?? 1) > 1;
}

/** Whether the touched element, or one around it in the sheet, can scroll. */
function canScroll(touched: Element, sheet: Element) {
  let element: Element | null = touched;
  while (element && element !== sheet) {
    const scrolls = /auto|scroll/.test(getComputedStyle(element).overflowY);
    if (scrolls && element.scrollHeight > element.clientHeight) return true;
    element = element.parentElement;
  }
  return false;
}
