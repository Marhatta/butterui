"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { MouseEvent } from "react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { NotificationAction } from "./notification-action";
import type { InboxUndo, useInboxUndo } from "./use-inbox-undo";

/**
 * Says what just changed, with a button to take it back. It goes away after a
 * few seconds. See `use-inbox-undo.ts`.
 */
export function NotificationUndo({
  undo,
  hoverProps,
  onUndo,
}: {
  undo: InboxUndo | null;
  /** Keeps it while the mouse is on it. */
  hoverProps: ReturnType<typeof useInboxUndo>["hoverProps"];
  onUndo: (event: MouseEvent<HTMLElement>) => void;
}) {
  const reducedMotion = useReducedMotion();

  return (
    // Always on the page, because screen readers only read changes inside a
    // status area that was already there.
    <div
      role="status"
      className="pointer-events-none absolute inset-x-3 bottom-3 z-20"
    >
      <AnimatePresence>
        {undo && (
          <motion.div
            {...hoverProps}
            initial={{ opacity: 0, y: reducedMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : 16 }}
            transition={reducedMotion ? reducedMotionFallback : butterSpring}
            className="pointer-events-auto flex min-h-12 items-center justify-between gap-3 rounded-[calc(var(--corner)*0.75)] border border-butterui-border bg-butterui-raised py-2 ps-4 pe-2 text-sm shadow-lg"
          >
            {undo.text}
            <NotificationAction onClick={onUndo}>Undo</NotificationAction>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
