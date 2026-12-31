"use client";

import { motion, useReducedMotion } from "motion/react";
import { type ReactNode, useState } from "react";
import {
  butterSpring,
  MOTION_INTENSITY,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { LOADING_STEP, TourLoading } from "./tour-loading";
import type { TourStep } from "./tour-types";
import { useTour } from "./use-tour";

/** The step's picture, title and text. */
export function TourContent({
  step,
  titleId,
  textId,
  isRtl,
  children,
}: {
  step: TourStep;
  titleId: string;
  textId: string;
  isRtl: boolean;
  /** The hint, so it's read out as well. */
  children: ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  const { index, count, loadingButton } = useTour();

  // Which way people went: 1 is forward, -1 is back, 0 when the tour just opened.
  const [previous, setPrevious] = useState({ index, direction: 0 });
  // Set while rendering, so the first frame of the new step already has it.
  if (previous.index !== index)
    setPrevious({ index, direction: index > previous.index ? 1 : -1 });
  // A new step comes in from the side that people went to.
  const enterFrom = isRtl ? -previous.direction : previous.direction;

  return (
    // A status area, so screen readers read each new step while focus stays on
    // Next. It's always there, because they only read changes inside one.
    <div role="status">
      <motion.div
        key={step.id}
        initial={
          reducedMotion || enterFrom === 0
            ? false
            : { opacity: 0, x: enterFrom * 16 * MOTION_INTENSITY }
        }
        animate={{ opacity: 1, x: 0 }}
        transition={reducedMotion ? reducedMotionFallback : butterSpring}
      >
        {step.media && (
          <div className="mb-3.5 overflow-hidden rounded-[calc(var(--corner)*0.6)] bg-butterui-raised [&>:is(img,video)]:block [&>:is(img,video)]:w-full">
            {step.media}
          </div>
        )}
        {count > 1 && (
          <span className="sr-only">
            Step {index + 1} of {count}.
          </span>
        )}
        <p id={titleId} className="font-semibold text-base text-balance">
          {step.title}
        </p>
        {step.content && (
          <div
            id={textId}
            className="mt-1 text-butterui-muted text-sm leading-relaxed [&_a]:font-medium [&_a]:text-butterui-accent [&_a]:underline [&_a]:underline-offset-2"
          >
            {step.content}
          </div>
        )}
        {children}
      </motion.div>
      {/* The title already says it on the loading card. */}
      {loadingButton && step !== LOADING_STEP && (
        <TourLoading isShown={Boolean(step.actions)} />
      )}
    </div>
  );
}
