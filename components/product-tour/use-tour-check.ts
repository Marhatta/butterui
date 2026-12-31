import { useAnimationFrame } from "motion/react";
import { useLayoutEffect, useState } from "react";
import { safely } from "./tour-safely";
import { findField } from "./tour-target";
import type { TourStep } from "./tour-types";

/** "failed": your function threw an error. */
type CheckResult = "locked" | "pending" | "done" | "failed";
type CheckState = "none" | "locked" | "pending" | "done";

/** Checks whether people did what the step asks: fill in a field, or what your function says. */
function checkStep(
  { waitFor }: TourStep,
  target: Element | null,
): CheckResult | null {
  if (waitFor === "value") {
    const field = target && findField(target);
    if (!field) return "done";
    const isFilledIn = field.value.trim() !== "" && field.validity.valid;
    return isFilledIn ? "done" : "locked";
  }
  if (typeof waitFor === "function") {
    const result = safely<boolean | "pending" | "failed">(waitFor, "failed");
    if (result === "pending" || result === "failed") return result;
    return result ? "done" : "locked";
  }
  return null;
}

/**
 * Keeps checking a step with `waitFor: "value"` or a function. Gives "none" when
 * there's nothing to wait for. `onDone` runs once your function says that people
 * are done.
 */
export function useTourCheck(
  step: TourStep,
  target: Element | null,
  onDone: () => void,
) {
  const [lastCheck, setLastCheck] = useState<{
    id: string;
    state: CheckState;
  } | null>(null);
  // Another step's result says nothing about this one.
  const lastState = lastCheck?.id === step.id ? lastCheck.state : "none";

  function update() {
    const result = checkStep(step, target);
    if (!result) return;
    const wasWaiting = lastState === "locked" || lastState === "pending";

    let state: CheckState = "none";
    if (result === "locked" || result === "pending") state = result;
    // It only counts when it changes during this step. If it was done already,
    // people have nothing to do here.
    else if (result === "done" && (wasWaiting || lastState === "done"))
      state = "done";

    if (lastCheck?.id === step.id && lastState === state) return;
    setLastCheck({ id: step.id, state });
    if (state === "done" && typeof step.waitFor === "function") onDone();
  }

  // Before the browser draws, so a field that's already filled in never shows as
  // empty. Then on every frame, because a value that your app sets itself, such
  // as a suggestion people pick, doesn't send an event.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new step or target is checked at once, everything else on the next frame
  useLayoutEffect(update, [step.id, target]);
  useAnimationFrame(update);

  return lastState;
}
