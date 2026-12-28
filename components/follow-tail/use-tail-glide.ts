import { useReducedMotion } from "motion/react";
import { type RefObject, useEffect, useRef } from "react";
import { SLACK } from "./follow-tail-position";

/** How quickly it catches up, in milliseconds. Higher is slower. */
const EASE = 80;

type GlideOptions = {
  /** Goes there at once. */
  instant?: boolean;
  onArrive?: () => void;
};

/**
 * Scrolls down smoothly, usually to the end.
 *
 * Motion's `animate` needs to know where it will stop, and starts over when
 * that changes. With text streaming in, that's on every frame, so it would
 * hardly move. This asks `goal` where to go on each frame instead.
 */
export function useTailGlide(
  scrollerRef: RefObject<HTMLElement | null>,
  onMove: () => void,
) {
  const reducedMotion = useReducedMotion();
  const arrive = useRef<(() => void) | undefined>(undefined);
  // 0 while nothing moves.
  const frame = useRef(0);

  function stop() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** Asks this where to go. It can change on the way. */
  const goal = useRef<() => number>(() => 0);

  function to(
    nextGoal: () => number,
    { instant = false, onArrive }: GlideOptions = {},
  ) {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    goal.current = nextGoal;
    arrive.current = onArrive;

    if (instant || reducedMotion) {
      stop();
      // The larger of the two, so it never moves up.
      scroller.scrollTop = Math.max(scroller.scrollTop, nextGoal());
      onMove();
      onArrive?.();
      return;
    }
    // Already on its way. It will turn to the new goal by itself.
    if (frame.current) return;

    let last = performance.now();

    // `requestAnimationFrame` calls this and passes the current time.
    function move(now: number) {
      const box = scrollerRef.current;
      if (!box) return stop();

      // Each frame covers a part of what's left, so it slows down as it gets
      // close. `part` goes from 0 to 1: about a fifth on a 60Hz screen, and more
      // after a slow frame, so the speed is the same on every screen.
      const part = 1 - Math.exp((last - now) / EASE);
      last = now;
      // The end can move on the way, as it does while text streams in.
      const end = goal.current();
      // From far away, only the last screen glides. Thousands of rows flying
      // past would be slow and hard to look at.
      const from = Math.max(box.scrollTop, end - box.clientHeight);
      box.scrollTop = from + Math.max(1, (end - from) * part);

      // Browsers round the position, so on a zoomed page a small step may not
      // move it at all. Then it's close enough to finish.
      const isStuck = box.scrollTop <= from;
      const arrived = isStuck || end - box.scrollTop <= SLACK;
      if (arrived) box.scrollTop = Math.max(from, end);
      onMove();
      if (!arrived) {
        frame.current = requestAnimationFrame(move);
        return;
      }
      stop();
      arrive.current?.();
    }
    frame.current = requestAnimationFrame(move);
  }

  return { to, stop };
}
