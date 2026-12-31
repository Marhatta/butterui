import { useReducedMotion } from "motion/react";
import { type RefObject, useEffect, useRef } from "react";
import { ROUNDING_SLACK } from "./follow-tail-position";

/** How quickly it catches up, in milliseconds. Higher is slower. */
const CATCH_UP_TIME = 80;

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
 * hardly move. This asks `getGoal` where to go on each frame instead.
 */
export function useTailGlide(
  scrollerRef: RefObject<HTMLElement | null>,
  onMove: () => void,
) {
  const reducedMotion = useReducedMotion();
  // 0 while nothing moves.
  const frameId = useRef(0);
  // Both can change on the way.
  const latestGetGoal = useRef<() => number>(() => 0);
  const latestOnArrive = useRef<(() => void) | undefined>(undefined);

  function stop() {
    cancelAnimationFrame(frameId.current);
    frameId.current = 0;
  }

  useEffect(() => () => cancelAnimationFrame(frameId.current), []);

  function to(
    getGoal: () => number,
    { instant = false, onArrive }: GlideOptions = {},
  ) {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    latestGetGoal.current = getGoal;
    latestOnArrive.current = onArrive;

    if (instant || reducedMotion) {
      stop();
      // The larger of the two, so it never moves up.
      scroller.scrollTop = Math.max(scroller.scrollTop, getGoal());
      onMove();
      onArrive?.();
      return;
    }
    // Already on its way. It will turn to the new goal by itself.
    if (frameId.current) return;

    let lastFrameTime = performance.now();
    function moveOneFrame(now: number) {
      if (!scrollerRef.current) return stop();
      const goal = latestGetGoal.current();
      const timePassed = now - lastFrameTime;
      lastFrameTime = now;
      const hasArrived = moveTowards(scrollerRef.current, goal, timePassed);
      onMove();
      if (!hasArrived) {
        frameId.current = requestAnimationFrame(moveOneFrame);
        return;
      }
      stop();
      latestOnArrive.current?.();
    }
    frameId.current = requestAnimationFrame(moveOneFrame);
  }

  return { to, stop };
}

/** Scrolls a part of the way to `goal`. Returns true once it's there. */
function moveTowards(scroller: HTMLElement, goal: number, timePassed: number) {
  // Each frame covers a share of what's left, such as a fifth. The steps get
  // smaller as less is left, so it slows down at the end.
  //
  // The share depends on how long the last frame took. A 120Hz screen draws
  // twice as many frames as a 60Hz one, so each step has to be smaller for the
  // same speed. `Math.exp` does that: it gives the share that's left after this
  // much time (1 after no time, almost 0 after a long time). One minus that is
  // the share to cover now.
  const stepShare = 1 - Math.exp(-timePassed / CATCH_UP_TIME);
  // From far away, only the last screen glides. Thousands of rows flying past
  // would be slow and hard to look at.
  const start = Math.max(scroller.scrollTop, goal - scroller.clientHeight);
  scroller.scrollTop = start + Math.max(1, (goal - start) * stepShare);

  // Browsers round the position, so on a zoomed page a small step may not move
  // it at all. Then it's close enough to finish.
  const isStuck = scroller.scrollTop <= start;
  const hasArrived = isStuck || goal - scroller.scrollTop <= ROUNDING_SLACK;
  if (hasArrived) scroller.scrollTop = Math.max(start, goal);
  return hasArrived;
}
