import { useEffect } from "react";
import { moveFocus, usesArrowKeys } from "./tour-focus";
import { useLatest } from "./use-latest";

type Options = {
  layer: HTMLElement;
  isOpen: boolean;
  /** Tab stays inside the tour, and the keys work wherever focus is. */
  isPageBlocked: boolean;
  /** What Tab can reach besides the card. */
  target: Element | null;
  onClose: () => void;
  onNext?: () => void;
  onBack?: () => void;
};

/** Whether this is a plain press of the left or right arrow, meant for the tour. */
function isTourArrow(event: KeyboardEvent, layer: HTMLElement) {
  const isArrow = event.key === "ArrowRight" || event.key === "ArrowLeft";
  const hasModifier =
    event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
  const active = document.activeElement;
  const isForTour = active === document.body || layer.contains(active);
  return isArrow && !hasModifier && isForTour && !usesArrowKeys(active);
}

/** Escape closes the tour, the arrow keys move it, and Tab stays inside. */
export function useTourKeys(options: Options) {
  const latestOptions = useLatest(options);
  const { isOpen } = options;

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const { layer, isPageBlocked, target, onClose, onNext, onBack } =
        latestOptions.current;
      const active = document.activeElement;
      // A video in the card fills the screen, and has its own keys.
      if (document.fullscreenElement || event.isComposing) return;
      if (!isPageBlocked && !layer.contains(active)) return;

      // Keeps your own menu or dialog from using the same press.
      const claimEvent = () => {
        event.preventDefault();
        event.stopPropagation();
      };

      if (event.key === "Escape") {
        claimEvent();
        onClose();
      } else if (event.key === "Tab") {
        if (isPageBlocked) moveFocus(event, target ? [target, layer] : [layer]);
      } else if (event.key === "Enter") {
        // Holding it down would run through steps nobody has seen.
        if (event.repeat && active?.closest("button")) event.preventDefault();
      } else if (isTourArrow(event, layer)) {
        claimEvent();
        if (event.repeat) return;
        const isRtl = getComputedStyle(layer).direction === "rtl";
        const isForward = (event.key === "ArrowRight") !== isRtl;
        if (isForward) onNext?.();
        else onBack?.();
      }
    };

    // Before the page's own keys.
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [isOpen, latestOptions]);
}
