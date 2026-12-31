import {
  animate,
  type PanInfo,
  useDragControls,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { type PointerEvent, useRef } from "react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";

// Close after a pull this far, or a flick this fast (pixels a second).
const CLOSE_DISTANCE = 120;
const CLOSE_SPEED = 500;

/** Lets people pull the sheet down to close it. */
export function useSheetDrag(enabled: boolean, onClose: () => void) {
  const reducedMotion = useReducedMotion();
  const controls = useDragControls();
  const y = useMotionValue(0);
  const isDragging = useRef(false);
  if (!enabled) return { sheetProps: {}, startDrag: undefined };

  const goBack = (velocity = 0) =>
    animate(y, 0, {
      ...(reducedMotion ? reducedMotionFallback : butterSpring),
      velocity,
    });

  return {
    /** For the sheet, which moves. */
    sheetProps: {
      style: { y },
      drag: "y" as const,
      dragControls: controls,
      // Only the header starts a drag. The list below it scrolls.
      dragListener: false,
      // Never higher than open, and it stays where the finger leaves it.
      dragConstraints: { top: 0 },
      dragElastic: 0,
      dragMomentum: false,
      onDragStart: () => {
        isDragging.current = true;
      },
      onDragEnd: (_event: unknown, { offset, velocity }: PanInfo) => {
        isDragging.current = false;
        if (offset.y > CLOSE_DISTANCE || velocity.y > CLOSE_SPEED) onClose();
        else goBack(velocity.y);
      },
      // A tap also stops a sheet that's still opening, so send it on its way.
      onPointerUp: () => {
        if (y.get() !== 0 && !isDragging.current) goBack();
      },
    },
    /** For the header. */
    startDrag: (event: PointerEvent) => controls.start(event),
  };
}
