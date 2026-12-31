import { useReducedMotion } from "motion/react";
import { useRef } from "react";
import { readBox, type TourScreen } from "./tour-measure";
import { scrollToTarget } from "./tour-scroll";
import type { TourBox } from "./tour-types";
import { useKeyboardChange } from "./use-keyboard-change";

// In milliseconds. After this, a scroll to the target counts as done.
const MAX_SCROLL_TIME = 1000;

type Options = {
  target: Element | null;
  isNewStep: boolean;
  screen: TourScreen;
  cardHeight: number;
};

/**
 * Brings the target into view on a new step, and when the keyboard covers it.
 * Call what it returns on every frame. That tells you where the target is, and
 * where it will be after the scroll.
 */
export function useTourScroll() {
  const reducedMotion = useReducedMotion();
  const readKeyboardChange = useKeyboardChange();
  const scroll = useRef<{ endBox: TourBox; deadline: number } | null>(null);

  return ({ target, isNewStep, screen, cardHeight }: Options) => {
    const keyboardChange = readKeyboardChange(screen.visibleArea, isNewStep);

    if (isNewStep || keyboardChange === "opened") {
      scroll.current = target && {
        endBox: scrollToTarget(target, () => readBox(target), {
          freeArea: freeAreaOf(screen, cardHeight),
          smooth: !reducedMotion,
        }),
        deadline: performance.now() + MAX_SCROLL_TIME,
      };
    }

    const box = target && readBox(target);
    const hasArrived = box && scroll.current && isDone(scroll.current, box);
    if (hasArrived) scroll.current = null;

    return {
      box,
      /** The same as `box` when nothing scrolls. */
      endBox: scroll.current?.endBox ?? box,
      /** The room or the target just changed, so the card should glide. */
      hasChanged: keyboardChange !== null || Boolean(hasArrived),
    };
  };
}

/** The part of the screen where people can see the target. */
function freeAreaOf(
  { cardArea, visibleArea, isSheet }: TourScreen,
  cardHeight: number,
) {
  // On a phone, the sheet covers the bottom, so it ends where the sheet starts.
  return {
    top: visibleArea.top,
    bottom: isSheet ? cardArea.bottom - cardHeight : visibleArea.bottom,
  };
}

function isDone(
  { endBox, deadline }: { endBox: TourBox; deadline: number },
  box: TourBox,
) {
  // How far it still is, sideways and up or down together. `Math.abs` makes both
  // count, whichever way it moves. Browsers round, so almost there is enough.
  const distance = Math.abs(box.x - endBox.x) + Math.abs(box.y - endBox.y);
  return distance < 2 || performance.now() > deadline;
}
