import { useRef } from "react";

// In pixels. A smaller change is the browser's own bars that come and go.
const MIN_KEYBOARD_HEIGHT = 80;

/**
 * Tells whether a phone's keyboard just opened or closed. Browsers don't say so,
 * but the part of the page that people can see suddenly gets a lot shorter or
 * taller. Call what it returns on every frame.
 */
export function useKeyboardChange() {
  const lastHeight = useRef(0);

  return (
    visibleArea: { top: number; bottom: number },
    isNewStep: boolean,
  ): "opened" | "closed" | null => {
    const height = visibleArea.bottom - visibleArea.top;
    // Above zero when it got shorter, below zero when it got taller.
    const lostHeight = lastHeight.current - height;
    const hasChanged = Math.abs(lostHeight) > MIN_KEYBOARD_HEIGHT;
    if (isNewStep || hasChanged) lastHeight.current = height;

    if (!hasChanged) return null;
    return lostHeight > 0 ? "opened" : "closed";
  };
}
