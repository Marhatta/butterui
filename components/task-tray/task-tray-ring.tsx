"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  butterSnappy,
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { cn } from "@/lib/utils";
import type { TaskStatus } from "./task-tray-types";

/**
 * A small progress ring. Give it a `value` from 0 to 100, or leave `value` out
 * while the length is unknown, and the ring spins. A finished task draws a
 * tick. Give it a `label` to make it a progress bar for screen readers.
 */
export function TaskTrayRing({
  status,
  value,
  label,
  size = 18,
}: {
  status: TaskStatus;
  value?: number;
  label?: string;
  size?: number;
}) {
  const reducedMotion = useReducedMotion();
  const isLengthUnknown = value === undefined && status === "pending";
  const filledPart = Math.min(100, Math.max(0, value ?? 0)) / 100;
  const lineTransition = reducedMotion ? reducedMotionFallback : butterSnappy;

  return (
    <div
      {...(label && {
        role: "progressbar",
        "aria-label": label,
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        // No value tells screen readers that the length is unknown.
        "aria-valuenow": value,
      })}
      className="grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 20 20"
        aria-hidden
        className={cn(
          "col-start-1 row-start-1 size-full -rotate-90",
          isLengthUnknown && "animate-spin motion-reduce:animate-pulse",
        )}
      >
        {/* The track. Waiting tasks get a dashed one. */}
        <circle
          cx="10"
          cy="10"
          r="8"
          fill="none"
          strokeWidth="2.5"
          strokeDasharray={status === "queued" ? "2 3.03" : undefined}
          className="stroke-butterui-raised"
        />

        {/* The line that fills. Only its length changes, a small paint-only animation. */}
        <motion.circle
          cx="10"
          cy="10"
          r="8"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={false}
          animate={{
            pathLength: isLengthUnknown ? 0.25 : filledPart,
            // A round end would show a dot at 0, so the line hides instead.
            opacity: isLengthUnknown || filledPart > 0 ? 1 : 0,
          }}
          transition={lineTransition}
          className={LINE_COLORS[status]}
        />
      </svg>

      {status === "success" && (
        <svg
          viewBox="0 0 20 20"
          aria-hidden
          className="col-start-1 row-start-1 size-full"
        >
          <motion.path
            d="M6.5 10.5l2.3 2.3 4.7-5"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="stroke-butterui-success"
            // The tick draws itself after the ring closes.
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={
              reducedMotion
                ? reducedMotionFallback
                : { ...butterSpring, delay: 0.1 }
            }
          />
        </svg>
      )}
    </div>
  );
}

/** The color of the line for each status. */
const LINE_COLORS: Record<TaskStatus, string> = {
  queued: "stroke-butterui-muted",
  pending: "stroke-butterui-accent-fill",
  paused: "stroke-butterui-muted",
  success: "stroke-butterui-success",
  error: "stroke-butterui-danger",
  canceled: "stroke-butterui-muted",
};
