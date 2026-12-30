"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { KeyboardEvent } from "react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { cn } from "@/lib/utils";
import type { Task } from "./task-tray";
import {
  focusTray,
  type TaskHandlers,
  TaskTrayRow,
  textButtonStyles,
  useKeepFocus,
} from "./task-tray-row";

/** The rows, and the buttons under them. Used by `TaskTray`. */
export function TaskTrayList({
  tasks,
  maxHeight,
  ...handlers
}: TaskHandlers & {
  tasks: Task[];
  maxHeight: string | number;
}) {
  const { onCancel, onRetry, onDismiss } = handlers;
  const reducedMotion = useReducedMotion();
  const transition = reducedMotion ? reducedMotionFallback : butterSpring;
  // "Cancel all" and its neighbours go away when the tasks change.
  const focusKept = useKeepFocus("section");

  const finished = tasks.filter(
    (task) => task.status === "success" || task.status === "canceled",
  );
  const failed = tasks.filter((task) => task.status === "error");
  const active = tasks.filter((task) => CANCELABLE.has(task.status));
  const showCancelAll = onCancel && active.length >= 2;
  const showClear = onDismiss && finished.length >= 2;
  const showRetryAll = onRetry && failed.length >= 2;
  const hasButtons = showClear || showRetryAll || showCancelAll;

  // Arrow keys move between rows. Escape cancels the task in focus.
  function handleKeyDown(event: KeyboardEvent<HTMLLIElement>, task: Task) {
    const row = event.currentTarget;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const rows = Array.from(row.parentElement?.children ?? []);
      const next =
        rows[rows.indexOf(row) + (event.key === "ArrowDown" ? 1 : -1)];
      if (next instanceof HTMLElement) {
        event.preventDefault();
        next.focus();
      }
    }
    if (event.key === "Escape" && onCancel && CANCELABLE.has(task.status)) {
      // Stops a dialog around the tray from closing on the same key.
      event.preventDefault();
      event.stopPropagation();
      row.focus();
      onCancel(task);
    }
  }

  return (
    <>
      <div style={{ maxHeight }} className="overflow-y-auto overscroll-contain">
        {/* Rows come in one after another when the list opens. A row added later comes in by itself. */}
        <motion.ul
          initial="hidden"
          animate="shown"
          variants={{
            shown: {
              transition: { staggerChildren: reducedMotion ? 0 : 0.03 },
            },
          }}
          className="relative m-0 list-none p-0"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {tasks.map((task) => (
              <motion.li
                key={task.id}
                layout="position"
                tabIndex={-1}
                variants={{
                  hidden: { opacity: 0, y: -6 },
                  shown: { opacity: 1, y: 0 },
                }}
                exit={{ opacity: 0 }}
                transition={transition}
                // The row's keys only work while focus is on the row or its buttons.
                onKeyDown={(event) => handleKeyDown(event, task)}
                className={cn(
                  "group/row",
                  rowStyles,
                  // At the end of the tray, its corners would cut off the focus ring.
                  !hasButtons && "last:rounded-b-(--corner)",
                )}
              >
                <TaskTrayRow task={task} {...handlers} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>

      {hasButtons && (
        <div
          {...focusKept}
          className="flex justify-end gap-2 border-butterui-border border-t px-2 py-2"
        >
          {showCancelAll && (
            <button
              type="button"
              onClick={(event) => {
                focusTray(event.currentTarget);
                for (const task of active) onCancel(task);
              }}
              className={cn(textButtonStyles, "me-auto text-butterui-muted")}
            >
              Cancel all
            </button>
          )}
          {showRetryAll && (
            <button
              type="button"
              onClick={(event) => {
                focusTray(event.currentTarget);
                for (const task of failed) onRetry(task);
              }}
              className={cn(textButtonStyles, "text-butterui-danger")}
            >
              Retry failed
            </button>
          )}
          {showClear && (
            <button
              type="button"
              onClick={(event) => {
                focusTray(event.currentTarget);
                for (const task of finished) onDismiss(task);
              }}
              className={cn(textButtonStyles, "text-butterui-muted")}
            >
              Clear finished
            </button>
          )}
        </div>
      )}
    </>
  );
}

const CANCELABLE = new Set<Task["status"]>(["queued", "pending", "paused"]);

const rowStyles = cn(
  "border-butterui-border border-t px-4 py-3",
  "focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:-outline-offset-2",
);
