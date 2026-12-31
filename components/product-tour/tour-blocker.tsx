"use client";

import { motion, useTransform } from "motion/react";
import { boxPath, WHOLE_SCREEN } from "./tour-shape";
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
  const hole = useTransform(
    () => WHOLE_SCREEN + boxPath(spotlight.readDestination()),
  );

  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full">
      <motion.path
        data-tour-blocker=""
        d={hasHole ? hole : WHOLE_SCREEN}
        fillRule="evenodd"
        onPointerDown={onPress}
        // Keeps focus on Next, or the Enter key would stop working.
        onMouseDown={(event) => event.preventDefault()}
        className="pointer-events-auto fill-transparent"
      />
    </svg>
  );
}
