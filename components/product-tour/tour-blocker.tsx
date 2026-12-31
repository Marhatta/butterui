"use client";

import { motion, useTransform } from "motion/react";
import { boxOutline, SCREEN_OUTLINE } from "./tour-shape";
import type { TourSpotlight } from "./use-tour-spotlight";

/**
 * Catches presses on the page, so people can't press something by accident
 * during the tour. `hasHole` leaves the lit area open, for a step people do
 * themselves.
 *
 * It's apart from the light because it doesn't glide: the target can be pressed
 * right away, while the light is still on its way.
 */
export function TourBlocker({
  spotlight,
  hasHole,
  onPress,
}: {
  spotlight: TourSpotlight;
  hasHole: boolean;
  onPress: () => void;
}) {
  const screenWithHole = useTransform(
    () => SCREEN_OUTLINE + boxOutline(spotlight.readDestination()),
  );

  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full">
      <motion.path
        data-tour-blocker=""
        d={hasHole ? screenWithHole : SCREEN_OUTLINE}
        fillRule="evenodd"
        onPointerDown={onPress}
        // Keeps focus on Next, or the Enter key would stop working.
        onMouseDown={(event) => event.preventDefault()}
        className="pointer-events-auto fill-transparent"
      />
    </svg>
  );
}
