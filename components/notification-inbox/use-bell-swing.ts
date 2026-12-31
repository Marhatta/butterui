import { animate, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { butterFloat } from "@/components/butterui/butter-motion";

// How hard the bell is pushed, in degrees a second.
const PUSH_SPEED = 420;

/**
 * Swings the bell once when the count goes up. `isStill` holds it still: while
 * the list first loads, and while the inbox is open.
 */
export function useBellSwing(count: number, isStill: boolean) {
  const reducedMotion = useReducedMotion();
  const rotate = useMotionValue(0);
  const previous = useRef({ count, isStill });

  useEffect(() => {
    const hasIncreased = count > previous.current.count;
    // The first load goes from 0 to, say, 3. Those aren't new.
    const wasStill = previous.current.isStill;
    previous.current = { count, isStill };
    if (!hasIncreased || isStill || wasStill || reducedMotion) return;

    // Starts and ends at rest. The push alone makes it swing out and back.
    animate(rotate, 0, { ...butterFloat, velocity: PUSH_SPEED });
  }, [count, isStill, reducedMotion, rotate]);

  return rotate;
}
