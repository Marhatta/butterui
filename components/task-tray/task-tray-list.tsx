"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { KeyboardEvent } from "react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { cn } from "@/lib/utils";
import { listButtonsFor, TaskTrayListButtons } from "./task-tray-list-buttons";
import { isUnfinished } from "./task-tray-progress";
import { TaskTrayRow } from "./task-tray-row";
import { insetFocusStyles } from "./task-tray-styles";
import type { Task, TaskHandlers } from "./task-tray-types";

/** The rows, and the buttons under them. Used by `TaskTray`. */
export function TaskTrayList({
  tasks,
  maxHeight,
  ...handlers
}: TaskHandlers & {
  tasks: Task[];
  maxHeight: string | number;
}) {
  const reducedMotion = useReducedMotion();
  const buttons = listButtonsFor(tasks, handlers);
  const hasButtons = buttons.length > 0;

  function cancelOnEscape(event: KeyboardEvent<HTMLLIElement>, task: Task) {
    if (event.key !== "Escape") return;
    if (!handlers.onCancel || !isUnfinished(task.status)) return;
    // Stops a dialog around the tray from closing on the same key.
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.focus();
    handlers.onCancel(task);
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
                transition={
                  reducedMotion ? reducedMotionFallback : butterSpring
                }
                // The row's keys only work while focus is on the row or its buttons.
                onKeyDown={(event) => {
                  moveToNextRow(event);
                  cancelOnEscape(event, task);
                }}
                className={cn(
                  "group/row border-butterui-border border-t px-4 py-3",
                  insetFocusStyles,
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

      {hasButtons && <TaskTrayListButtons buttons={buttons} />}
    </>
  );
}

/** Up and Down go from row to row. */
function moveToNextRow(event: KeyboardEvent<HTMLLIElement>) {
  const row = event.currentTarget;
  let nextRow: Element | null = null;
  if (event.key === "ArrowDown") nextRow = row.nextElementSibling;
  if (event.key === "ArrowUp") nextRow = row.previousElementSibling;
  if (!(nextRow instanceof HTMLElement)) return;
  event.preventDefault();
  nextRow.focus();
}
