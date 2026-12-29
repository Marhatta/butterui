"use client";

import { Trash2Icon } from "lucide-react";
import {
  animate,
  motion,
  type PanInfo,
  useDragControls,
  useIsPresent,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  butterSnappy,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { cn } from "@/lib/utils";

// Remove after a swipe this far, or a flick this fast (pixels a second).
const FAR = 110;
const FAST = 600;
// Keep it when the finger moves back this fast at the end.
const BACK = 200;

export type NotificationSwipeProps = {
  /** Leave it out to turn swiping off. */
  onRemove?: () => void;
  children: ReactNode;
};

/** Lets people swipe a row away, to either side. Touch only. */
export function NotificationSwipe({
  onRemove,
  children,
}: NotificationSwipeProps) {
  const reducedMotion = useReducedMotion();
  const controls = useDragControls();
  const box = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  // Which way the row has moved: 1 is right, -1 is left, 0 is in its place.
  const [side, setSide] = useState(0);
  useMotionValueEvent(x, "change", (now) => setSide(Math.sign(now)));
  // Counts swipes that asked your app to remove the row.
  const [asked, setAsked] = useState(0);
  const isDragging = useRef(false);
  // Removes the row. Set while it's still sliding off the screen.
  const waiting = useRef<() => void>(undefined);
  // False once your app has taken the row out of the list.
  const isPresent = useIsPresent();

  const goBack = useCallback(
    () => animate(x, 0, reducedMotion ? reducedMotionFallback : butterSnappy),
    [reducedMotion, x],
  );

  // If the row stays in the list, or comes back with Undo, it returns to its place.
  useEffect(() => {
    if (!asked || !isPresent) return;
    const moving = goBack();
    return () => moving.stop();
  }, [asked, isPresent, goBack]);

  // If the panel closes before the row is off the screen, still remove it.
  useEffect(() => () => waiting.current?.(), []);

  function finish(_event: unknown, { offset, velocity }: PanInfo) {
    isDragging.current = false;
    const way = Math.sign(offset.x);
    const far = Math.abs(offset.x) > FAR;
    // A flick only counts in the direction the row already moved.
    const fast = velocity.x * way > FAST;
    const changedMind = velocity.x * way < -BACK;
    if ((!far && !fast) || changedMind) {
      goBack();
      return;
    }

    // Removing redraws the list, which can take a moment on a slow phone. So
    // the row slides off first, and nobody sees it wait.
    const width = box.current?.offsetWidth ?? 0;
    // Several things below can call this, but it must run only once.
    const remove = () => {
      if (waiting.current !== remove) return;
      waiting.current = undefined;
      onRemove?.();
      setAsked((count) => count + 1);
    };
    waiting.current = remove;
    // Aims past the edge, because a spring slows down at the end.
    animate(x, way * width * 1.3, {
      ...(reducedMotion ? reducedMotionFallback : butterSnappy),
      velocity: velocity.x,
      onUpdate: (now) => {
        if (Math.abs(now) >= width) remove();
      },
      onComplete: remove,
    });
  }

  if (!onRemove) return <div className="bg-butterui-surface">{children}</div>;

  return (
    <div ref={box} className="relative overflow-hidden">
      {/* Only there while the row is moved. A long list would be slow to open with one under every row. */}
      {side !== 0 && (
        <div
          aria-hidden
          className="absolute inset-0 bg-butterui-danger text-butterui-surface"
        >
          <Trash2Icon
            className={cn(
              "absolute inset-y-0 my-auto size-5",
              // On the side that opens.
              side > 0 ? "left-6" : "right-6",
            )}
          />
        </div>
      )}
      <motion.div
        drag="x"
        dragControls={controls}
        // Started by hand, because it's for touch only. A mouse has the button.
        dragListener={false}
        dragMomentum={false}
        onPointerDown={(event) => {
          // Not while it's sliding off, or a tap would stop it halfway.
          if (event.pointerType === "touch" && !waiting.current) {
            controls.start(event);
          }
        }}
        // A tap also stops a row on its way back, so send it on its way again.
        onPointerUp={() => {
          const isStopped = x.get() !== 0 && !isDragging.current;
          if (isStopped && !waiting.current) goBack();
        }}
        onDragStart={() => {
          isDragging.current = true;
        }}
        onDragEnd={finish}
        style={{ x }}
        // `touch-pan-y`: a finger moving up or down still scrolls the list.
        className="relative touch-pan-y bg-butterui-surface"
      >
        {children}
      </motion.div>
    </div>
  );
}
