import { motion, useReducedMotion } from "motion/react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";

/** Solid at the bottom, and see-through at the top. */
const FADE = "linear-gradient(to top, black 10%, transparent)";

/**
 * Fades the rows out behind the pill, so it doesn't cut through their text.
 *
 * It takes the background color of the scroll area, so it matches any design.
 * On a scroll area with no background of its own, nothing shows.
 */
export function FollowTailFade() {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={reducedMotion ? reducedMotionFallback : butterSpring}
      className="absolute inset-x-0 bottom-0 h-16 bg-inherit forced-colors:hidden"
      // Not a class: without the mask this would hide the rows, and older
      // Chrome only knows the `Webkit` name.
      style={{ WebkitMaskImage: FADE, maskImage: FADE }}
    />
  );
}
