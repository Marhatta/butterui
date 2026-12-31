"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { cn } from "@/lib/utils";

// From one dot to the next, in pixels: the dot is 6 and the space is 6.
const DOT_STEP = 12;
// More dots than this don't fit, and nobody counts them. The numbers stay.
const MAX_DOTS = 8;

/** How far people are: "2 of 4", and a dot for each step. Seen ones keep some color. */
export function TourProgress({
  index,
  count,
}: {
  index: number;
  count: number;
}) {
  const reducedMotion = useReducedMotion();

  return (
    // Hidden from screen readers, because the step itself says "Step 2 of 4".
    <div
      aria-hidden="true"
      className="flex items-center gap-2.5 text-butterui-muted text-xs tabular-nums"
    >
      <span>
        {index + 1} of {count}
      </span>
      {count <= MAX_DOTS && (
        // Always drawn from left to right, and mirrored as a whole where people
        // read the other way.
        <div dir="ltr" className="relative flex gap-1.5 rtl:-scale-x-100">
          {Array.from({ length: count }, (_, dotIndex) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: the dots are all the same
              key={dotIndex}
              className={cn(
                "size-1.5 rounded-full transition-colors duration-300",
                // A step people have seen.
                dotIndex < index
                  ? "bg-butterui-accent-fill/55"
                  : "bg-butterui-muted/35",
              )}
            />
          ))}
          <motion.span
            initial={false}
            animate={{ x: index * DOT_STEP }}
            transition={reducedMotion ? reducedMotionFallback : butterSpring}
            className="absolute left-0 top-0 size-1.5 rounded-full bg-butterui-accent-fill"
          />
        </div>
      )}
    </div>
  );
}
