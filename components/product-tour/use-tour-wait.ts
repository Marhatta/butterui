import { useState } from "react";
import { canPress, pressableIn, pressTarget } from "./tour-press";
import { findField } from "./tour-target";
import type { TourStep } from "./tour-types";
import { useTargetClick } from "./use-target-click";
import { useTourCheck } from "./use-tour-check";

export type TourWait = {
  /**
   * "none": the step doesn't ask people to do anything. "click": it wants a
   * press on the target. "locked": it can't go on yet. "pending": your app is
   * working on it. "done": now it can.
   */
  state: "none" | "click" | "locked" | "pending" | "done";
  /** What the Next button does. */
  onNext: () => void;
  /** How often people pressed Next too early. */
  earlyPresses: number;
};

type Options = {
  step: TourStep;
  target: Element | null;
  isLast: boolean;
  /** People already asked for another step. */
  isChangingStep: boolean;
  goToNextStep: () => void;
};

/** Waits for people to do the step themselves, when the step asks for that. */
export function useTourWait({
  step,
  target,
  isLast,
  isChangingStep,
  goToNextStep,
}: Options): TourWait {
  const { id, waitFor } = step;
  const isClickStep = waitFor === "click" || waitFor === "click-only";
  const checkState = useTourCheck(step, target, goToNextStep);
  useTargetClick(isClickStep ? target : null, goToNextStep);
  const [early, setEarly] = useState({ id, presses: 0 });
  const earlyPresses = early.id === id ? early.presses : 0;

  function findState(): TourWait["state"] {
    // The target is missing, so there is nothing to do, and Next just works.
    if (!waitFor || (step.target && !target)) return "none";
    if (!isClickStep) return checkState;
    if (!target) return "none";
    return waitFor === "click-only" && !isLast ? "locked" : "click";
  }
  const state = findState();

  /** Brings people to the place where they have to do something. */
  function pointAtTarget() {
    setEarly({ id, presses: earlyPresses + 1 });
    if (target) (findField(target) ?? pressableIn(target)).focus();
  }

  function onNext() {
    // Nothing to do but wait: for the next step, or for your app.
    if (isChangingStep || state === "pending") return;
    if (state === "locked") {
      // A button that can't be pressed now would leave people stuck.
      const isStuck = isClickStep && target && !canPress(target);
      if (!isStuck) return pointAtTarget();
    }
    // Presses it for people, because the next step may need what it opens. The
    // press then moves the tour. On the last step, Done only closes the tour.
    if (state === "click" && target && !isLast && pressTarget(target)) return;
    goToNextStep();
  }

  return { state, onNext, earlyPresses };
}
