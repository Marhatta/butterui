"use client";

import { ChevronDownIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { MouseEvent, PointerEvent, ReactNode } from "react";
import {
  butterFloat,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { cn } from "@/lib/utils";
import { TaskTrayRing } from "./task-tray-ring";
import { insetFocusStyles, pressStyles } from "./task-tray-styles";
import type { TaskStatus } from "./task-tray-types";

/** The ring and the sentences at the top. A press opens and closes the list. */
export function TaskTrayHeader({
  status,
  percent,
  title,
  detail,
  isRunning,
  isOpen,
  onPress,
  startDrag,
}: {
  status: TaskStatus;
  /** For all tasks together. Undefined while it's unknown. */
  percent?: number;
  title: ReactNode;
  detail?: ReactNode;
  isRunning: boolean;
  isOpen: boolean;
  onPress: (event: MouseEvent) => void;
  /** On a draggable tray, a drag can start on the header. */
  startDrag?: (event: PointerEvent) => void;
}) {
  const reducedMotion = useReducedMotion();
  const roundPercent = percent === undefined ? undefined : Math.round(percent);
  const isDone = status === "success";

  return (
    <>
      {/* A status area, so screen readers read each new summary. */}
      <div role="status" className="min-w-0 flex-1">
        <button
          type="button"
          aria-expanded={isOpen}
          // Motion waits for a few pixels of movement, so a tap is still a tap.
          onPointerDown={startDrag}
          onClick={onPress}
          className={cn(
            "flex cursor-pointer items-center gap-3 py-2",
            pressStyles,
            // The header is wide, so a small change is enough.
            "active:scale-98",
            insetFocusStyles,
            // The same corners as the surface, so they don't cut off the focus ring.
            isOpen
              ? "min-h-14 w-full rounded-t-(--corner) rounded-b-md px-4"
              : "min-h-11 rounded-full ps-3 pe-4",
            // Stops the page from scrolling while people drag on touch screens.
            startDrag && "touch-none active:cursor-grabbing",
          )}
        >
          {/* When everything is done, the ring settles with a soft bounce. */}
          <motion.span
            key={isDone ? "done" : "working"}
            initial={isDone ? { scale: 0.8 } : false}
            animate={{ scale: 1 }}
            transition={reducedMotion ? reducedMotionFallback : butterFloat}
            className="grid"
          >
            <TaskTrayRing status={status} value={percent} size={20} />
          </motion.span>

          <span className="min-w-0 flex-1 text-start">
            <span className="block truncate font-medium text-sm">{title}</span>
            {isOpen && detail && (
              <>
                {" "}
                <span className="block truncate text-butterui-muted text-xs">
                  {detail}
                </span>
              </>
            )}
          </span>

          {/* The percent changes all the time, so screen readers skip it. The ring has the value. */}
          {!isOpen && isRunning && roundPercent !== undefined && (
            <span
              aria-hidden
              className="text-butterui-muted text-sm tabular-nums"
            >
              {roundPercent}%
            </span>
          )}
          {isOpen && (
            <ChevronDownIcon
              aria-hidden
              className="size-4 rotate-180 text-butterui-muted"
            />
          )}
        </button>
      </div>

      {/* Outside the button, because screen readers skip what is inside one. */}
      {isRunning && (
        <div
          role="progressbar"
          aria-label="All tasks"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={roundPercent}
          className="sr-only"
        />
      )}
    </>
  );
}
