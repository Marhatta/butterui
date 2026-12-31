import { useEffect, useState } from "react";
import type { TourStep } from "./tour-types";
import { useTourPrepare } from "./use-tour-prepare";
import { useTourTarget } from "./use-tour-target";

// In milliseconds. Anything faster than this feels instant, and a spinner would
// only flash.
const LOADING_DELAY = 150;

/**
 * The step on screen, and its target. When people go to another step, the old
 * one stays until the page is ready for `requestedStep`.
 */
export function useShownStep(
  steps: TourStep[],
  requestedStep: TourStep,
  isOpen: boolean,
) {
  const isReady = useTourPrepare(requestedStep, isOpen);
  const shown = useTourTarget(requestedStep, isReady, isOpen);
  const isChangingStep = shown?.id !== requestedStep.id;
  const isLoading = useLoadingDelay(
    isChangingStep && Boolean(requestedStep.prepare),
  );

  return {
    /** Null until the first step is ready. */
    step: shown && (steps.find(({ id }) => id === shown.id) ?? requestedStep),
    target: shown?.target ?? null,
    isChangingStep,
    isLoading,
  };
}

/** Turns true once something has taken long enough to show that it's loading. */
function useLoadingDelay(isWaiting: boolean) {
  const [hasDelayPassed, setDelayPassed] = useState(false);

  useEffect(() => {
    if (!isWaiting) return;
    const timer = setTimeout(() => setDelayPassed(true), LOADING_DELAY);
    return () => {
      clearTimeout(timer);
      setDelayPassed(false);
    };
  }, [isWaiting]);

  return isWaiting && hasDelayPassed;
}
