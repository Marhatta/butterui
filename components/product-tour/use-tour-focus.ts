import { type RefObject, useLayoutEffect, useRef } from "react";
import { focusablesIn } from "./tour-focus";

type Options = {
  layer: HTMLElement;
  cardRef: RefObject<HTMLElement | null>;
  stepId: string;
  target: Element | null;
  /** The step waits for people to use the target, so focus goes there. */
  isInteractive: boolean;
  /** The page can still be used, so focus is only moved if it's in the tour. */
  isPageUsable: boolean;
  isOpen: boolean;
};

/** Brings keyboard focus to each step. */
export function useTourFocus({
  layer,
  cardRef,
  stepId,
  target,
  isInteractive,
  isPageUsable,
  isOpen,
}: Options) {
  const isFirstStep = useRef(true);
  const previousTarget = useRef<Element | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new step or target moves focus, not a render
  useLayoutEffect(() => {
    if (!isOpen) return;
    const active = document.activeElement;
    const isInTour =
      active === document.body ||
      layer.contains(active) ||
      previousTarget.current?.contains(active);
    const isBusyElsewhere = isPageUsable && !isFirstStep.current && !isInTour;
    isFirstStep.current = false;
    previousTarget.current = target;
    if (isBusyElsewhere) return;

    const card = cardRef.current;
    const elementToFocus =
      (isInteractive && target && focusablesIn(target)[0]) ||
      card?.querySelector<HTMLElement>("[data-tour-primary]") ||
      (card && focusablesIn(card)[0]) ||
      card;
    // The tour does its own scrolling.
    const focus = () => elementToFocus?.focus({ preventScroll: true });
    if (elementToFocus !== active) focus();

    if (!isPageUsable && !isInteractive) return keepFocusIn(layer, focus);
  }, [stepId, target, isOpen]);
}

/**
 * Takes focus back when a menu that just opened or closed grabs it a moment
 * later. Only a few times, because two that keep taking it from each other would
 * never stop.
 */
function keepFocusIn(layer: HTMLElement, focus: () => void) {
  let triesLeft = 3;
  let frame = 0;
  // On the next frame, when the menu is done.
  const takeFocusBack = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!layer.contains(document.activeElement)) focus();
    });
  };
  const onFocusIn = (event: FocusEvent) => {
    if (triesLeft === 0 || layer.contains(event.target as Node)) return;
    triesLeft -= 1;
    takeFocusBack();
  };

  takeFocusBack();
  window.addEventListener("focusin", onFocusIn, true);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("focusin", onFocusIn, true);
  };
}
