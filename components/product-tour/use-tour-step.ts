import { useState } from "react";
import type { TourStep } from "./tour-types";

type Options = {
  steps: TourStep[];
  isOpen: boolean;
  step?: string;
  defaultStep?: string;
  onStepChange?: (id: string) => void;
};

/**
 * Knows which step the tour is on. Your app can keep that with `step`. If not,
 * it's kept here, and starts over each time the tour opens.
 */
export function useTourStep({
  steps,
  isOpen,
  step,
  defaultStep,
  onStepChange,
}: Options) {
  const [ownStepId, setOwnStepId] = useState(defaultStep);
  const [wasOpen, setWasOpen] = useState(isOpen);

  // Set while rendering, not in an effect, so the old step never shows.
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setOwnStepId(defaultStep);
  }

  // A saved step may be gone by now. The tour then starts at the first one.
  const currentId = step ?? ownStepId;
  const index = Math.max(
    0,
    steps.findIndex(({ id }) => id === currentId),
  );

  function goTo(nextId: string) {
    const nextIndex = steps.findIndex(({ id }) => id === nextId);
    if (nextIndex === -1) {
      console.error(`ProductTour: there is no step with the id "${nextId}".`);
      return;
    }
    if (nextIndex === index) return;
    if (step === undefined) setOwnStepId(nextId);
    onStepChange?.(nextId);
  }

  return { index, goTo };
}
