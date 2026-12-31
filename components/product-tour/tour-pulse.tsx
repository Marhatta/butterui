"use client";

import { motion, useReducedMotion } from "motion/react";
import type { TourSpotlight } from "./use-tour-spotlight";

/**
 * Soft waves around the target, to say "press here", on a step that people do
 * themselves. Three waves take under five seconds, and then it rests. Something
 * that moves for longer needs a pause button, or it keeps people from reading.
 */
export function TourPulse({
  spotlight,
  delay,
}: {
  spotlight: TourSpotlight;
  /** In seconds, before the first wave. */
  delay: number;
}) {
  if (useReducedMotion()) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: spotlight.x.destination,
        y: spotlight.y.destination,
        // These don't animate. They only change when the target does.
        width: spotlight.width.destination,
        height: spotlight.height.destination,
        borderRadius: spotlight.radius.destination,
      }}
      className="absolute top-0 left-0"
    >
      <motion.div
        initial={{ opacity: 0 }}
        // Waits until it's on the screen, so people don't miss it.
        whileInView={{ opacity: [0.7, 0], scale: [1, 1.2] }}
        viewport={{ once: true }}
        transition={{ duration: 1.5, repeat: 2, ease: "easeOut", delay }}
        className="absolute inset-0 rounded-[inherit] border-2 border-butterui-accent-fill bg-butterui-accent-fill/25"
      />
    </motion.div>
  );
}
