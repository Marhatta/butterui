import {
  animate,
  type PanInfo,
  useDragControls,
  useMotionValue,
} from "motion/react";
import { type PointerEvent, type RefObject, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { butterSpring } from "@/components/butterui/butter-motion";
import type { TrayCorner } from "./task-tray-types";

// How far a flick carries the tray: its speed times this many seconds.
// A fast throw lands in the corner it points at, even from the middle.
const FLICK_SECONDS = 0.2;

/**
 * Lets people drag the tray and throw it into a corner. When they let go, it
 * picks the nearest corner, counting the speed of the throw, and springs there
 * from where it was, keeping that speed.
 */
export function useCornerDrag({
  enabled,
  ref,
  setCorner,
  reducedMotion,
}: {
  enabled: boolean;
  ref: RefObject<HTMLElement | null>;
  setCorner: (corner: TrayCorner) => void;
  reducedMotion: boolean;
}) {
  // The offset from the corner. Motion moves these while dragging.
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const controls = useDragControls();
  // A drag ends with a click on the header, which must not open or close it.
  const hasDragged = useRef(false);

  // Turning dragging off drops any offset left from a spring that was still
  // moving, so the tray is in its place when dragging comes back.
  useEffect(() => {
    if (enabled) return;
    x.jump(0);
    y.jump(0);
  }, [enabled, x, y]);

  /** Moves to a corner, starting from where the tray is drawn now. */
  function moveTo(next: TrayCorner, velocity = { x: 0, y: 0 }) {
    const element = ref.current;
    if (!element) return;
    const oldBox = element.getBoundingClientRect();

    // Puts the tray in its new corner before the browser paints, so it can be measured there.
    flushSync(() => setCorner(next));

    // Where the tray sits in its new corner. The measured place includes the
    // offset from the drag, so that comes off. If the app kept the old corner,
    // this is the old place.
    const newBox = element.getBoundingClientRect();
    const restingLeft = newBox.left - x.get();
    const restingTop = newBox.top - y.get();

    // The offset from the new corner back to where people last saw it, so it
    // doesn't jump. Then the offset springs to 0, and the tray is in its corner.
    x.set(oldBox.left - restingLeft);
    y.set(oldBox.top - restingTop);
    if (reducedMotion) {
      x.set(0);
      y.set(0);
      return;
    }
    animate(x, 0, { ...butterSpring, velocity: velocity.x });
    animate(y, 0, { ...butterSpring, velocity: velocity.y });
  }

  function onDragEnd(_event: unknown, info: PanInfo) {
    const element = ref.current;
    if (!element) return;
    const box = element.getBoundingClientRect();
    const isRtl = getComputedStyle(element).direction === "rtl";

    // Where the middle of the tray would land if it kept going for a moment.
    const landX = box.left + box.width / 2 + info.velocity.x * FLICK_SECONDS;
    const landY = box.top + box.height / 2 + info.velocity.y * FLICK_SECONDS;
    const isRight = landX > window.innerWidth / 2;
    const isBottom = landY > window.innerHeight / 2;

    moveTo(
      `${isBottom ? "bottom" : "top"}-${isRight !== isRtl ? "end" : "start"}`,
      info.velocity,
    );
  }

  if (!enabled) return { moveTo, dragProps: {}, wasDragged: () => false };

  return {
    moveTo,
    /** Props for the element that moves. */
    dragProps: {
      drag: true,
      dragControls: controls,
      // Only the header starts a drag, so the list still scrolls and its buttons work.
      dragListener: false,
      // The tray picks its corner on release. No gliding on its own.
      dragMomentum: false,
      onDragStart: () => {
        hasDragged.current = true;
      },
      onDragEnd,
      style: { x, y },
    },
    /** Starts a drag from the header. */
    startDrag(event: PointerEvent) {
      hasDragged.current = false;
      controls.start(event);
    },
    /** True once, right after a drag, so the click that ends it is skipped. */
    wasDragged() {
      const didDrag = hasDragged.current;
      hasDragged.current = false;
      return didDrag;
    },
  };
}
