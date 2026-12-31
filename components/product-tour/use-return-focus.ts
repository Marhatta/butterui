import { useEffect, useLayoutEffect, useRef } from "react";
import { focusablesIn } from "./tour-focus";

type Options = {
  layer: HTMLElement;
  target: Element | null;
  isOpen: boolean;
};

/** Gives focus back at the end of the tour, to what had it before. */
export function useReturnFocus({ layer, target, isOpen }: Options) {
  const focusBeforeTour = useRef<Element | null>(null);

  // A layout effect, because the tour takes focus right after this.
  useLayoutEffect(() => {
    const active = document.activeElement;
    // Not a button in a tour that's just closing. It'll be gone.
    if (active !== document.body && !active?.closest("[data-tour-layer]"))
      focusBeforeTour.current = active;
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the tour closes
  useEffect(() => {
    if (isOpen) return;
    const active = document.activeElement;
    // Only if focus would be lost. People may have pressed something else.
    const isLost = active === document.body || layer.contains(active);
    if (!isLost) return;
    // It may be gone. Then the target is the closest place.
    const returnElement = focusBeforeTour.current?.isConnected
      ? (focusBeforeTour.current as HTMLElement)
      : target && focusablesIn(target)[0];
    returnElement?.focus({ preventScroll: true });
  }, [isOpen]);
}
