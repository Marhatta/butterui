import { type FocusEvent, useLayoutEffect, useRef } from "react";

/**
 * Keeps focus inside the tray when a focused button goes away because its task
 * moved on. Spread the result on the element around the buttons. Focus goes to
 * the nearest `fallback` around the button.
 */
export function useKeepFocus(fallback: "li" | "section") {
  const lastFocused = useRef<
    { button: Element; fallbackElement: HTMLElement | null } | undefined
  >(undefined);
  useLayoutEffect(() => {
    const previous = lastFocused.current;
    if (!previous || previous.button.isConnected) return;
    lastFocused.current = undefined;
    if (document.activeElement === document.body)
      previous.fallbackElement?.focus({ preventScroll: true });
  });

  return {
    onFocus: ({ target }: FocusEvent) => {
      lastFocused.current = {
        button: target,
        fallbackElement: target.closest(fallback),
      };
    },
    onBlur: ({ target, relatedTarget }: FocusEvent) => {
      if (relatedTarget) lastFocused.current = undefined;
      // A click on the page's background also blurs with nowhere to go. A
      // button that is being removed is gone a moment later; this one stays.
      else
        queueMicrotask(() => {
          if (target.isConnected) lastFocused.current = undefined;
        });
    },
  };
}
