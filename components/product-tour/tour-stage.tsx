"use client";

import { animate, useMotionValue, useReducedMotion } from "motion/react";
import { type ForwardedRef, useImperativeHandle, useRef } from "react";
import { butterSpring } from "@/components/butterui/butter-motion";
import { useSheetScrollLock } from "@/components/butterui/hooks/use-sheet-scroll-lock";
import { TourBlocker } from "./tour-blocker";
import { TourCard, type TourCardProps } from "./tour-card";
import { TourLight } from "./tour-light";
import { TourPulse } from "./tour-pulse";
import type { TourStep } from "./tour-types";
import { useReturnFocus } from "./use-return-focus";
import { useTour } from "./use-tour";
import { useTourFocus } from "./use-tour-focus";
import { useTourKeys } from "./use-tour-keys";
import { useTourPlacement } from "./use-tour-placement";
import { useTourWait } from "./use-tour-wait";

type Props = {
  layer: HTMLElement;
  step: TourStep;
  target: Element | null;
  isOpen: boolean;
  /** People already asked for another step, and this one is still on screen. */
  isChangingStep: boolean;
  focusMode: boolean;
  cardProps: TourCardProps;
  appRef: ForwardedRef<HTMLDivElement>;
};

/** What people see: the dark page with the lit area, and the card. */
export function TourStage({
  layer,
  step,
  target,
  isOpen,
  isChangingStep,
  focusMode,
  cardProps,
  appRef,
}: Props) {
  const tour = useTour();
  const cardRef = useRef<HTMLDivElement | null>(null);
  // The app's `ref` gets the same element.
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(
    appRef,
    () => cardRef.current,
    [],
  );

  const wait = useTourWait({
    step,
    target,
    isLast: tour.index === tour.count - 1,
    isChangingStep,
    goToNextStep: tour.next,
  });
  const isLocked = wait.state === "locked" || wait.state === "pending";
  // Also once the field is filled in, because people may want to change it.
  const isInteractive = Boolean(step.waitFor && target);

  const { spotlight, cardX, cardY, placement } = useTourPlacement({
    layer,
    cardRef,
    stepId: step.id,
    target,
    preferredSide: step.side,
    startsFullScreen: focusMode,
  });

  // First this one, because it has to know what had focus before the tour.
  useReturnFocus({ layer, target, isOpen });
  useTourFocus({
    layer,
    cardRef,
    stepId: step.id,
    target,
    isInteractive,
    isPageUsable: !focusMode,
    isOpen,
  });
  useTourKeys({
    layer,
    isOpen,
    isPageBlocked: focusMode,
    target: isInteractive ? target : null,
    onClose: tour.close,
    onNext: isLocked ? undefined : wait.onNext,
    onBack: tour.back,
  });
  // Not when the target is taller than the screen, so people can see all of it.
  const isPageLocked =
    focusMode && placement?.isSheet && placement.side !== "over";
  useSheetScrollLock(useRef(layer), Boolean(isPageLocked));

  // A press on the dark page does nothing, so the card says "over here".
  const reducedMotion = useReducedMotion();
  const scale = useMotionValue(1);
  const bumpCard = () => {
    if (reducedMotion) return;
    // Only a push. The spring brings it back.
    animate(scale, 1, { ...butterSpring, velocity: 0.8 });
  };

  return (
    <>
      {focusMode && isOpen && (
        <TourBlocker
          spotlight={spotlight}
          hasHole={isInteractive}
          onPress={bumpCard}
        />
      )}
      <TourLight spotlight={spotlight} isPageDark={focusMode} />
      {target && (wait.state === "click" || wait.state === "locked") && (
        <TourPulse
          // A new key starts the waves again.
          key={`${step.id} ${wait.earlyPresses}`}
          spotlight={spotlight}
          delay={wait.earlyPresses > 0 ? 0 : 0.6}
        />
      )}
      <TourCard
        {...cardProps}
        cardRef={cardRef}
        step={step}
        wait={wait}
        isModal={focusMode && !isInteractive}
        isRtl={getComputedStyle(layer).direction === "rtl"}
        spotlight={spotlight}
        x={cardX.animated}
        y={cardY.animated}
        scale={scale}
        placement={placement}
      />
    </>
  );
}
