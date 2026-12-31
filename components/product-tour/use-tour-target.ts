import { useAnimationFrame } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { findTarget } from "./tour-target";
import type { TourStep } from "./tour-types";

// In milliseconds. A target that shows up within this time feels instant.
const MAX_WAIT = 300;
// `prepare` just changed the page, such as going to another one, so the target
// is very likely on its way. The card says that it's loading.
const MAX_WAIT_AFTER_PREPARE = 3000;

type ShownStep = { id: string; target: Element | null };

/**
 * Finds the step's target and says which step to show. Looks again on every
 * frame, because a menu may still be opening, or your app may draw the target
 * again.
 *
 * Until the page is ready and the target is there, the last step stays. If the
 * target takes long, the new step shows in the middle of the screen, and moves
 * to its target later. So a missing target never blocks the tour.
 */
export function useTourTarget(
  step: TourStep,
  isReady: boolean,
  isOpen: boolean,
) {
  const [shownStep, setShownStep] = useState<ShownStep | null>(null);
  // When the target was last there, or when the search for it started.
  const lastFoundAt = useRef(0);

  function updateShownStep() {
    // It stays where it is while it fades out, also if the target is gone.
    if (!isOpen || !isReady) return;
    const target = step.target ? findTarget(step.target) : null;
    const isMissing = step.target && !target;
    const isNew = shownStep?.id !== step.id;
    const maxWait = step.prepare && isNew ? MAX_WAIT_AFTER_PREPARE : MAX_WAIT;

    const now = performance.now();
    if (!isMissing) lastFoundAt.current = now;
    else if (now - lastFoundAt.current < maxWait) return;

    if (isNew || shownStep?.target !== target)
      setShownStep({ id: step.id, target });
  }

  // At once if the target is already there, so a press feels direct.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new step is looked up at once, everything else on the next frame
  useLayoutEffect(() => {
    lastFoundAt.current = performance.now();
    updateShownStep();
  }, [step.id, isReady]);
  useAnimationFrame(updateShownStep);

  return shownStep;
}
