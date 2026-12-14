"use client";

import { useInView, useReducedMotion } from "motion/react";
import { type RefObject, useEffect, useState } from "react";

/**
 * Steps through a list of durations (in ms) forever, and returns the current
 * step. Pauses while `ref` is off screen, so hidden loops cost nothing, and
 * does not run at all when the person prefers reduced motion.
 */
export function useLoop(ref: RefObject<Element | null>, durations: number[]) {
  const [step, setStep] = useState(0);
  const inView = useInView(ref);
  // With reduced motion the loop never starts, so the first step stays put.
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!inView || reducedMotion) return;
    const timer = setTimeout(
      () => setStep((current) => (current + 1) % durations.length),
      durations[step] ?? 1000,
    );
    return () => clearTimeout(timer);
  }, [inView, reducedMotion, step, durations]);

  return step;
}
