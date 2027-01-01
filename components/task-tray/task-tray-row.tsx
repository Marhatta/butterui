"use client";

import { memo } from "react";
import { useSteadyStatus } from "@/components/butterui/hooks/use-steady-status";
import { cn } from "@/lib/utils";
import { knownProgressOf } from "./task-tray-progress";
import { TaskTrayRing } from "./task-tray-ring";
import { TaskTrayRowButtons } from "./task-tray-row-buttons";
import { focusStyles, pressStyles } from "./task-tray-styles";
import type { Task, TaskHandlers, TaskStatus } from "./task-tray-types";
import { useKeepFocus } from "./use-keep-focus";

/**
 * One task: its icon, name, status, buttons and ring. Used by `TaskTray`.
 * `memo` skips a row whose task and handlers didn't change, so a progress
 * tick on one task doesn't redraw the others.
 */
export const TaskTrayRow = memo(function TaskTrayRow({
  task,
  onTaskClick,
  ...handlers
}: TaskHandlers & { task: Task }) {
  const keepFocusProps = useKeepFocus("li");
  const shownStatus = useSteadyStatus(task.status);
  const progress = knownProgressOf(task);
  const isProgressKnown = progress !== undefined;

  const canClick =
    onTaskClick && shownStatus === "success" && task.status === "success";
  // Only a task that is under way is a progress bar.
  const isProgressBar =
    shownStatus === "pending" || (shownStatus === "paused" && isProgressKnown);

  return (
    <div
      data-status={shownStatus}
      {...keepFocusProps}
      className="flex items-center gap-3"
    >
      {task.icon && (
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-butterui-raised text-butterui-muted [&_svg]:size-4">
          {task.icon}
        </span>
      )}

      <div className="min-w-0 flex-1">
        {canClick ? (
          <button
            type="button"
            onClick={() => onTaskClick(task)}
            className={cn(
              "relative block max-w-full cursor-pointer rounded-md text-start font-medium text-sm hover:underline",
              // The invisible `after` box makes the tap area 44px tall.
              "after:absolute after:inset-x-0 after:-inset-y-3",
              pressStyles,
              focusStyles,
            )}
          >
            <span className="block truncate">{task.name}</span>
          </button>
        ) : (
          // Not a <p>: a site style for paragraphs can turn `truncate` off.
          <div className="truncate font-medium text-sm">{task.name}</div>
        )}
        <p
          className={cn(
            "mt-0.5 flex gap-1 text-butterui-muted text-xs",
            shownStatus === "error" && "text-butterui-danger",
          )}
        >
          <span className="truncate">{statusText(task, shownStatus)}</span>
          {shownStatus === "pending" && isProgressKnown && (
            <>
              <span aria-hidden>·</span>
              <span className="tabular-nums">{Math.round(progress)}%</span>
            </>
          )}
        </p>
      </div>

      <TaskTrayRowButtons task={task} shownStatus={shownStatus} {...handlers} />

      <TaskTrayRing
        status={shownStatus}
        value={ringValue(shownStatus, progress)}
        label={isProgressBar ? task.name : undefined}
      />
    </div>
  );
});

/** How full the ring is. Undefined makes it spin. */
function ringValue(status: TaskStatus, progress: number | undefined) {
  if (status === "success") return 100;
  if (status === "queued" || status === "canceled") return 0;
  if (status === "pending") return progress;
  // A paused or failed task keeps its place.
  return progress ?? 0;
}

/**
 * Your own words win: an error message, or a detail such as "12 of 40 MB". A
 * failed or canceled task says so, even if an old detail is still on it.
 */
function statusText(task: Task, status: TaskStatus) {
  if (status === "error") return task.error || STATUS_WORDS.error;
  if (status === "canceled") return STATUS_WORDS.canceled;
  return task.detail || STATUS_WORDS[status];
}

const STATUS_WORDS: Record<TaskStatus, string> = {
  queued: "Waiting",
  pending: "Working…",
  paused: "Paused",
  success: "Done",
  error: "Failed",
  canceled: "Canceled",
};
