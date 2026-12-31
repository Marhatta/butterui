import {
  animate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";

/**
 * How to get to a new place. "jump": at once. "glide": with a spring. "follow":
 * it moves along with the page, and a glide that's still going carries on.
 */
export type TourMove = "jump" | "glide" | "follow";

/**
 * One number, such as an x position, that glides between steps but sticks to
 * its target while the page scrolls.
 *
 * With only a spring, it would trail behind on every scroll. So this keeps two
 * numbers, and adds them up to know what to draw:
 * - `destination`: where the target is now. Scrolling changes it at once.
 * - `offsetFromDestination`: how far from it we are drawn. Minus is before it
 *   (left or above), plus is after it (right or below). The spring brings it
 *   to 0.
 *
 * For example, a glide from 100 to 300:
 *
 *   destination + offsetFromDestination = animated
 *           100                       0        100   on the old target
 *           300                    -200        100   Next: nothing jumps
 *           300                     -80        220   gliding
 *           300                       0        300   there
 */
export function useTourGlide() {
  const reducedMotion = useReducedMotion();
  const destination = useMotionValue(0);
  const offsetFromDestination = useMotionValue(0);
  /** What people see on the screen. */
  const animated = useTransform(
    () => destination.get() + offsetFromDestination.get(),
  );

  function moveTo(value: number, move: TourMove) {
    if (move === "jump") offsetFromDestination.jump(0);
    if (move === "glide") {
      // It may still be gliding, so it keeps the speed it has now.
      const velocity = offsetFromDestination.getVelocity();
      // Where it is now, minus where it goes. Going right from 100 to 300, that
      // is -200. Going left from 300 to 100, it is 200.
      offsetFromDestination.jump(
        destination.get() + offsetFromDestination.get() - value,
      );
      animate(offsetFromDestination, 0, {
        ...(reducedMotion ? reducedMotionFallback : butterSpring),
        velocity,
      });
    }
    // For "follow" this is all: it moves by as much as the target did.
    destination.set(value);
  }

  return { animated, destination, moveTo };
}
