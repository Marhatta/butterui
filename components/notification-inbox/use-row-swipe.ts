import {
  animate,
  type PanInfo,
  useDragControls,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  type PointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  butterSnappy,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";

// Remove after a swipe this far, or a flick this fast (pixels a second).
const REMOVE_DISTANCE = 110;
const REMOVE_SPEED = 600;
// Keep it when the finger moves back this fast at the end.
const CANCEL_SPEED = 200;

/** Lets a finger move a row sideways, and removes it after a big enough swipe. */
export function useRowSwipe(
  container: RefObject<HTMLElement | null>,
  onRemove?: () => void,
) {
  const reducedMotion = useReducedMotion();
  const transition = reducedMotion ? reducedMotionFallback : butterSnappy;
  const controls = useDragControls();
  const x = useMotionValue(0);
  const isDragging = useRef(false);
  // Removes the row. Set while it's still sliding off the screen.
  const pendingRemove = useRef<() => void>(undefined);
  // Counts swipes that asked your app to remove the row.
  const [removeRequests, setRemoveRequests] = useState(0);
  // False once your app has taken the row out of the list.
  const isPresent = useIsPresent();

  const goBack = useCallback(() => animate(x, 0, transition), [transition, x]);

  // If the row stays in the list, or comes back with Undo, it returns to its place.
  useEffect(() => {
    if (!removeRequests || !isPresent) return;
    const returnAnimation = goBack();
    return () => returnAnimation.stop();
  }, [removeRequests, isPresent, goBack]);

  // If the panel closes before the row is off the screen, still remove it.
  // In a microtask, because an error in your app's code here would make React
  // take the whole app off the page.
  useEffect(() => () => queueMicrotask(() => pendingRemove.current?.()), []);

  /**
   * Removing redraws the list, which can take a moment on a slow phone. So the
   * row slides off first, and nobody sees it wait.
   */
  function slideOffAndRemove(direction: number, velocity: number) {
    const width = container.current?.offsetWidth ?? 0;
    // Several things below can call this, but it must run only once.
    const remove = () => {
      if (pendingRemove.current !== remove) return;
      pendingRemove.current = undefined;
      onRemove?.();
      setRemoveRequests((count) => count + 1);
    };
    pendingRemove.current = remove;
    // Aims past the edge, because a spring slows down at the end.
    animate(x, direction * width * 1.3, {
      ...transition,
      velocity,
      onUpdate: (currentX) => {
        if (Math.abs(currentX) >= width) remove();
      },
      onComplete: remove,
    });
  }

  return {
    /** How far the row has moved, in pixels. */
    x,
    /** For the part that moves. */
    swipeProps: {
      style: { x },
      drag: "x" as const,
      dragControls: controls,
      // Started by hand, because it's for touch only. A mouse has the button.
      dragListener: false,
      dragMomentum: false,
      onPointerDown: (event: PointerEvent) => {
        // Not while it's sliding off, or a tap would stop it halfway.
        if (event.pointerType === "touch" && !pendingRemove.current)
          controls.start(event);
      },
      // A tap also stops a row on its way back, so send it on its way again.
      onPointerUp: () => {
        const isStopped = x.get() !== 0 && !isDragging.current;
        if (isStopped && !pendingRemove.current) goBack();
      },
      onDragStart: () => {
        isDragging.current = true;
      },
      onDragEnd: (_event: unknown, { offset, velocity }: PanInfo) => {
        isDragging.current = false;
        const direction = Math.sign(offset.x);
        if (isRemoveSwipe(offset.x, velocity.x))
          slideOffAndRemove(direction, velocity.x);
        else goBack();
      },
    },
  };
}

/** Whether people swiped far or fast enough, and didn't change their mind. */
function isRemoveSwipe(distance: number, velocity: number) {
  // Below zero when the finger moves back to where it started.
  const speed = velocity * Math.sign(distance);
  if (speed < -CANCEL_SPEED) return false;
  return Math.abs(distance) > REMOVE_DISTANCE || speed > REMOVE_SPEED;
}
