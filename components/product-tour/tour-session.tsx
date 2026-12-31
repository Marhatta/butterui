"use client";

import { useIsPresent } from "motion/react";
import { type ForwardedRef, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import type { TourCardProps } from "./tour-card";
import { LOADING_STEP } from "./tour-loading";
import { TourStage } from "./tour-stage";
import type { TourStep } from "./tour-types";
import { useShownStep } from "./use-shown-step";
import { TourContext, type TourControls } from "./use-tour";
import { useTourLayer } from "./use-tour-layer";

type Props = {
  steps: TourStep[];
  /** The step people are on, or on their way to. */
  index: number;
  focusMode: boolean;
  goTo: (id: string) => void;
  onFinish: () => void;
  onClose: () => void;
  cardProps: TourCardProps;
  appRef: ForwardedRef<HTMLDivElement>;
};

/** One run of the tour, from opening to closing. */
export function TourSession({
  steps,
  index,
  focusMode,
  goTo,
  onFinish,
  onClose,
  cardProps,
  appRef,
}: Props) {
  // False while it animates out.
  const isOpen = useIsPresent();
  const requestedStep = steps[index] as TourStep;
  const { step, target, isChangingStep, isLoading } = useShownStep(
    steps,
    requestedStep,
    isOpen,
  );
  const { anchor, layer } = useTourLayer(target);

  // Nothing in it can be pressed from here on, and the page works again.
  useLayoutEffect(() => {
    if (layer) layer.inert = !isOpen;
  }, [layer, isOpen]);

  function next() {
    // Already on the way. A second press would skip a step nobody has seen.
    if (isChangingStep || !isOpen) return;
    const nextStep = steps[index + 1];
    if (nextStep) goTo(nextStep.id);
    else onFinish();
  }

  function back() {
    const previousStep = steps[index - 1];
    if (previousStep) goTo(previousStep.id);
  }

  const shownIndex = steps.indexOf(step ?? requestedStep);
  const buttonPressed = index < shownIndex ? "back" : "next";
  const controls: TourControls = {
    stepId: (step ?? requestedStep).id,
    index: shownIndex,
    count: steps.length,
    loadingButton: isLoading ? buttonPressed : null,
    next,
    back,
    goTo,
    close: onClose,
  };

  // Nothing shows yet while the first step gets ready, unless that takes long.
  const stepToDraw = step ?? (isLoading ? LOADING_STEP : null);

  return (
    <TourContext.Provider value={controls}>
      <span ref={anchor} className="contents" />
      {layer &&
        stepToDraw &&
        createPortal(
          <TourStage
            layer={layer}
            step={stepToDraw}
            target={target}
            isOpen={isOpen}
            isChangingStep={isChangingStep}
            focusMode={focusMode}
            cardProps={cardProps}
            appRef={appRef}
          />,
          layer,
        )}
    </TourContext.Provider>
  );
}
