import { useReducedMotion } from "motion/react";
import { useRef } from "react";
import { readBox, type TourScreen } from "./tour-measure";
import { scrollToTarget } from "./tour-scroll";
import type { TourBox } from "./tour-types";

// In milliseconds. After this, a scroll to the target counts as done.
const MAX_SCROLL_TIME = 1000;
// In pixels. When the screen gets this much shorter, the keyboard opened.
const MIN_KEYBOARD_HEIGHT = 80;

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
  const visibleHeight = useRef(0);
  const scroll = useRef<{ endBox: TourBox; deadline: number } | null>(null);

  return ({ target, isNewStep, screen, cardHeight }: Options) => {
    const { cardArea, visibleArea, isSheet } = screen;
    const newHeight = visibleArea.bottom - visibleArea.top;
    // Above zero when the screen got shorter, below zero when it got taller.
    const lostHeight = visibleHeight.current - newHeight;
    const hasKeyboardMoved = Math.abs(lostHeight) > MIN_KEYBOARD_HEIGHT;
    const hasKeyboardOpened = lostHeight > MIN_KEYBOARD_HEIGHT;
    if (isNewStep || hasKeyboardMoved) visibleHeight.current = newHeight;

    if (isNewStep || hasKeyboardOpened) {
      // On a phone, the sheet covers the bottom, so the free part ends where the
      // sheet starts.
      const freeArea = {
        top: visibleArea.top,
        bottom: isSheet ? cardArea.bottom - cardHeight : visibleArea.bottom,
      };
      scroll.current = target && {
        endBox: scrollToTarget(target, () => readBox(target), {
          freeArea,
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
      hasChanged: hasKeyboardMoved || Boolean(hasArrived),
    };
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
