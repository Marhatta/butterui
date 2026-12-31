"use client";

import { motion, useReducedMotion, useTransform } from "motion/react";
import {
  butterSnappy,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { boxPath, WHOLE_SCREEN } from "./tour-shape";
import type { TourSpotlight } from "./use-tour-spotlight";

/** The dark page with a lit area in it, and the gold line around that area. */
export function TourLight({
  spotlight,
  isPageDark,
}: {
  spotlight: TourSpotlight;
  isPageDark: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const litArea = useTransform(() => boxPath(spotlight.readAnimated()));
  const darkArea = useTransform(() => WHOLE_SCREEN + litArea.get());

  return (
    <motion.svg
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={reducedMotion ? reducedMotionFallback : butterSnappy}
      className="absolute inset-0 size-full"
    >
      {isPageDark && (
        <motion.path
          d={darkArea}
          fillRule="evenodd"
          className="fill-black/55"
        />
      )}
      {/* In dark mode, the dark page alone would hardly show where to look. */}
      <motion.path
        d={litArea}
        className="fill-none stroke-2 stroke-butterui-accent-fill"
      />
    </motion.svg>
  );
}
