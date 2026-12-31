"use client";

import { Trash2Icon } from "lucide-react";
import { motion, useMotionValueEvent } from "motion/react";
import { type ReactNode, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useRowSwipe } from "./use-row-swipe";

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
  const container = useRef<HTMLDivElement>(null);
  const { x, swipeProps } = useRowSwipe(container, onRemove);
  // Which way the row has moved: 1 is right, -1 is left, 0 is in its place.
  const [direction, setDirection] = useState(0);
  useMotionValueEvent(x, "change", (currentX) =>
    setDirection(Math.sign(currentX)),
  );

  if (!onRemove) return <div className="bg-butterui-surface">{children}</div>;

  return (
    <div ref={container} className="relative overflow-hidden">
      {/* Only there while the row is moved. A long list would be slow to open with one under every row. */}
      {direction !== 0 && (
        <div
          aria-hidden
          className="absolute inset-0 bg-butterui-danger text-butterui-surface"
        >
          <Trash2Icon
            className={cn(
              "absolute inset-y-0 my-auto size-5",
              // On the side that opens.
              direction > 0 ? "left-6" : "right-6",
            )}
          />
        </div>
      )}
      <motion.div
        {...swipeProps}
        // `touch-pan-y`: a finger moving up or down still scrolls the list.
        className="relative touch-pan-y bg-butterui-surface"
      >
        {children}
      </motion.div>
    </div>
  );
}
