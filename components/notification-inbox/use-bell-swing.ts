import { animate, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { butterFloat } from "@/components/butterui/butter-motion";

// How hard the bell is pushed, in degrees a second.
const PUSH = 420;

/**
 * Swings the bell once when the count goes up. `quiet` holds it still: while
 * the list first loads, and while the inbox is open.
 */
export function useBellSwing(count: number, quiet: boolean) {
  const reducedMotion = useReducedMotion();
  const rotate = useMotionValue(0);
  const last = useRef({ count, quiet });

  useEffect(() => {
    const isNew = count > last.current.count;
    // The first load goes from 0 to, say, 3. Those aren't new.
    const wasQuiet = last.current.quiet;
    last.current = { count, quiet };
    if (!isNew || quiet || wasQuiet || reducedMotion) return;

    // Starts and ends at rest. The push alone makes it swing out and back.
    animate(rotate, 0, { ...butterFloat, velocity: PUSH });
  }, [count, quiet, reducedMotion, rotate]);

  return rotate;
}
