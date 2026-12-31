import { useAnimationFrame } from "motion/react";
import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { readScreen } from "./tour-measure";
import { placeCard, type TourArea, type TourCardSide } from "./tour-place";
import { isVisible } from "./tour-target";
import type { TourBox, TourSide } from "./tour-types";
import { type TourMove, useTourGlide } from "./use-tour-glide";
import { useTourScroll } from "./use-tour-scroll";
import { useTourSpotlight } from "./use-tour-spotlight";

export type TourPlacement = {
  side: TourCardSide;
  isSheet: boolean;
  /** The height there is for the card, in pixels. */
  maxHeight: number;
};

/** Without a target, the light closes in the middle of the screen. */
const middleOf = ({ left, right, top, bottom }: TourArea): TourBox => ({
  x: (left + right) / 2,
  y: (top + bottom) / 2,
  width: 0,
  height: 0,
  radius: 0,
});

const wholeScreen = (): TourBox => ({
  x: 0,
  y: 0,
  width: document.documentElement.clientWidth,
  height: document.documentElement.clientHeight,
  radius: 0,
});

type Options = {
  layer: HTMLElement;
  cardRef: RefObject<HTMLElement | null>;
  stepId: string;
  target: Element | null;
  preferredSide?: TourSide;
  /** The light starts as big as the screen. Only nice when the page goes dark. */
  startsFullScreen: boolean;
};

/**
 * Keeps the lit area and the card in the right place.
 *
 * It measures on every frame. Scrolling, a resize, a picture that loads or a
 * panel that opens can all move the target, and no single browser event covers
 * them all. A tour is short, and one measurement costs very little.
 */
export function useTourPlacement({
  layer,
  cardRef,
  stepId,
  target,
  preferredSide,
  startsFullScreen,
}: Options) {
  const spotlight = useTourSpotlight();
  const cardX = useTourGlide();
  const cardY = useTourGlide();
  const updateScroll = useTourScroll();
  const [placement, setPlacement] = useState<TourPlacement | null>(null);

  // Null until the card has a place.
  const lastSide = useRef<TourCardSide | null>(null);

  function update(isNewStep: boolean) {
    const card = cardRef.current;
    if (!card) return;
    // Your app took it away, such as for another page. The card stays put until
    // the next step is ready.
    if (!isNewStep && target && !isVisible(target)) return;

    const screen = readScreen(layer);
    const { cardArea, isSheet } = screen;
    const cardSize = { width: card.offsetWidth, height: card.offsetHeight };
    const { box, endBox, hasChanged } = updateScroll({
      target,
      isNewStep,
      screen,
      cardHeight: cardSize.height,
    });

    const { side, x, y } = placeCard({
      // During the scroll, the card already goes to where the target will stop.
      box: endBox,
      cardSize,
      cardArea,
      isSheet,
      preferredSide,
      currentSide: isNewStep ? null : lastSide.current,
    });

    const isOtherSide = side !== lastSide.current;
    // A sheet, or a card in the middle, keeps its place in the next step. Only
    // its size changes, and with a glide it would bounce.
    const isOtherPlace = isNewStep && !isSheet && side !== "center";
    const shouldGlide = isOtherSide || isOtherPlace || hasChanged;
    const isFirstFrame = lastSide.current === null;
    let cardMove: TourMove = shouldGlide ? "glide" : "follow";
    if (isFirstFrame) cardMove = "jump";
    cardX.moveTo(x, cardMove);
    cardY.moveTo(y, cardMove);

    const litBox = box ?? middleOf(cardArea);
    if (isFirstFrame) {
      const opensWide = target && startsFullScreen;
      spotlight.moveTo(opensWide ? wholeScreen() : litBox, "jump");
    }
    spotlight.moveTo(litBox, isNewStep ? "glide" : "follow");

    lastSide.current = side;
    const maxHeight = Math.floor(cardArea.bottom - cardArea.top);
    setPlacement((current) =>
      current?.side === side &&
      current.isSheet === isSheet &&
      current.maxHeight === maxHeight
        ? current
        : { side, isSheet, maxHeight },
    );
  }

  // Before the browser draws, so a new step never shows in the old place.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new step or target starts a new move. Everything else is read on each frame.
  useLayoutEffect(() => update(true), [stepId, target]);
  useAnimationFrame(() => update(false));

  return { spotlight, cardX, cardY, placement };
}
