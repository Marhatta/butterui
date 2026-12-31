import { type RefObject, useEffect, useState } from "react";

/** Whether people are pointing at the tray, or have focus in it. */
export function useTrayInUse(
  tray: RefObject<HTMLElement | null>,
  isEmpty: boolean,
) {
  const [isPointerOver, setIsPointerOver] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);

  useEffect(() => {
    const element = tray.current;
    if (!element) return;
    const listeners = new AbortController();
    const { signal } = listeners;
    const listen = element.addEventListener.bind(element);

    listen("pointerenter", () => setIsPointerOver(true), { signal });
    listen("pointerleave", () => setIsPointerOver(false), { signal });
    listen("focusin", () => setHasFocus(true), { signal });
    listen(
      "focusout",
      // Moving from one button in the tray to another isn't leaving.
      (event) => setHasFocus(element.contains(event.relatedTarget as Node)),
      { signal },
    );
    return () => listeners.abort();
  }, [tray]);

  // A hidden tray may never hear the pointer leave or focus move on, which
  // would stop the next batch from clearing itself.
  if (isEmpty && (isPointerOver || hasFocus)) {
    setIsPointerOver(false);
    setHasFocus(false);
  }

  return isPointerOver || hasFocus;
}
