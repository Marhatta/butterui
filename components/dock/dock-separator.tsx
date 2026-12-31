"use client";

import { motion } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  useContext,
  useImperativeHandle,
  useRef,
} from "react";
import { cn } from "@/lib/utils";
import { DockContext } from "./dock-context";
import { isVertical } from "./dock-sides";
import { useDockPart } from "./use-dock-part";

// Motion uses these four names for its own events.
type MotionNames = "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd";

export type DockSeparatorProps = Omit<
  ComponentPropsWithoutRef<"hr">,
  MotionNames
>;

/** A thin line between groups of items. It slides with them but doesn't grow. */
export const DockSeparator = forwardRef<HTMLHRElement, DockSeparatorProps>(
  function DockSeparator({ className, ...props }, ref) {
    const separator = useRef<HTMLHRElement | null>(null);
    // The app's `ref` gets the same element.
    useImperativeHandle<HTMLHRElement | null, HTMLHRElement | null>(
      ref,
      () => separator.current,
      [],
    );
    const { positions, side } = useContext(DockContext);
    const { shift } = useDockPart(separator, positions);
    const vertical = isVertical(side);

    return (
      <motion.hr
        {...props}
        ref={separator}
        data-dock-part="separator"
        aria-orientation={vertical ? "horizontal" : "vertical"}
        style={{ ...props.style, ...(vertical ? { y: shift } : { x: shift }) }}
        className={cn(
          // `relative` keeps it above the dock's background.
          "relative self-center border-0 forced-colors:bg-[CanvasText]",
          "bg-[color-mix(in_oklab,var(--butterui-foreground)_14%,transparent)]",
          vertical ? "my-1 h-px w-8" : "mx-1 h-8 w-px",
          className,
        )}
      />
    );
  },
);
