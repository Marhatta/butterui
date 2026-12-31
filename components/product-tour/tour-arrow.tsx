"use client";

import { type MotionValue, motion, useTransform } from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import type { TourSide } from "./tour-types";
import type { TourSpotlight } from "./use-tour-spotlight";

const SIZE = 12;
// Keeps it on the straight part of the card's edge, in pixels.
const CORNER_GAP = 22;

// The side of the card the arrow is on, and which two of its edges have a line.
const SIDES: Record<TourSide, string> = {
  top: "-bottom-1.5 left-0 border-r border-b",
  bottom: "-top-1.5 left-0 border-t border-l",
  left: "-right-1.5 top-0 border-t border-r",
  right: "-left-1.5 top-0 border-b border-l",
};

/** The small point on the card's edge. It keeps pointing at the lit area while both move. */
export function TourArrow({
  side,
  spotlight,
  cardX,
  cardY,
}: {
  /** Where the card is, seen from the target. */
  side: TourSide;
  spotlight: TourSpotlight;
  cardX: MotionValue<number>;
  cardY: MotionValue<number>;
}) {
  const arrow = useRef<HTMLSpanElement>(null);
  const isAboveOrBelow = side === "top" || side === "bottom";
  // `middle` is where the arrow should point, counted from the start of the
  // card's edge, and `length` is how long that edge is. Half the arrow comes off,
  // because we place its start and not its middle.
  const keepOffCorners = (middle: number, length = 0) =>
    Math.max(
      CORNER_GAP,
      Math.min(middle - SIZE / 2, length - CORNER_GAP - SIZE),
    );

  // The middle of the lit area on the screen, minus where the card starts. That
  // makes it a place on the card.
  const x = useTransform(() =>
    keepOffCorners(
      spotlight.x.animated.get() +
        spotlight.width.animated.get() / 2 -
        cardX.get(),
      arrow.current?.parentElement?.offsetWidth,
    ),
  );
  const y = useTransform(() =>
    keepOffCorners(
      spotlight.y.animated.get() +
        spotlight.height.animated.get() / 2 -
        cardY.get(),
      arrow.current?.parentElement?.offsetHeight,
    ),
  );

  return (
    <motion.span
      ref={arrow}
      aria-hidden="true"
      style={{ ...(isAboveOrBelow ? { x } : { y }), rotate: 45 }}
      className={cn(
        "absolute size-3 rounded-[2px] border-butterui-border bg-butterui-surface",
        SIDES[side],
      )}
    />
  );
}
