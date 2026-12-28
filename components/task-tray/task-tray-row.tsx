"use client";

import { PauseIcon, PlayIcon, XIcon } from "lucide-react";
import {
  type FocusEvent,
  memo,
  type ReactNode,
  useLayoutEffect,
  useRef,
} from "react";
import { useSteadyStatus } from "@/components/butterui/hooks/use-steady-status";
import { cn } from "@/lib/utils";
import type { Task, TaskTrayProps } from "./task-tray";
import { TaskTrayRing } from "./task-tray-ring";

export type TaskHandlers = Pick<
  TaskTrayProps,
  "onTaskClick" | "onCancel" | "onPause" | "onResume" | "onRetry" | "onDismiss"
>;

// After a button goes away, focus would be lost. Move it somewhere safe.
const focusRow = (button: HTMLElement) =>
  button.closest<HTMLElement>("li")?.focus();
export const focusTray = (button: HTMLElement) =>
  button.closest<HTMLElement>("section")?.focus();

/**
 * Keeps focus inside the tray when a focused button goes away because its task
 * moved on. Spread the result on the element around the buttons. Focus goes to
 * the nearest `fallback` around the button.
 */
export function useKeepFocus(fallback: "li" | "section") {
  const held = useRef<{ button: Element; to: HTMLElement | null } | undefined>(
    undefined,
  );
  useLayoutEffect(() => {
    const kept = held.current;
    if (!kept || kept.button.isConnected) return;
    held.current = undefined;
    if (document.activeElement === document.body)
      kept.to?.focus({ preventScroll: true });
  });

  return {
    onFocus: ({ target }: FocusEvent) => {
      held.current = { button: target, to: target.closest(fallback) };
    },
    onBlur: ({ target, relatedTarget }: FocusEvent) => {
      if (relatedTarget) held.current = undefined;
      // A click on the page's background also blurs with nowhere to go. A
      // button that is being removed is gone a moment later; this one stays.
      else
        queueMicrotask(() => {
          if (target.isConnected) held.current = undefined;
        });
    },
  };
}

/**
 * One task: its icon, name, status, buttons and ring. Used by `TaskTray`.
 * `memo` skips a row whose task and handlers didn't change, so a progress
 * tick on one task doesn't redraw the others.
 */
export const TaskTrayRow = memo(function TaskTrayRow({
  task,
  onTaskClick,
  onCancel,
  onPause,
  onResume,
  onRetry,
  onDismiss,
}: TaskHandlers & { task: Task }) {
  // Runs your handler with this task, after moving focus out of the way.
  const press =
    (handler: (task: Task) => void, focus = focusRow) =>
    (button: HTMLElement) => {
      focus(button);
      handler(task);
    };

  const focusKept = useKeepFocus("li");

  const shown = useSteadyStatus(task.status);
  const known = Number.isFinite(task.progress);
  // Kept between 0 and 100. A broken value such as NaN counts as unknown.
  const progress = known ? Math.min(100, Math.max(0, task.progress ?? 0)) : 0;

  // A button has to fit both what the row shows and the real status, which can
  // be a moment ahead. A finished task must never still offer Cancel.
  const both = (...statuses: Task["status"][]) =>
    statuses.includes(shown) && statuses.includes(task.status);
  const canCancel = onCancel && both("queued", "pending", "paused");
  const canPause = onPause && both("pending");
  const canResume = onResume && both("paused");
  const canRetry = onRetry && both("error", "canceled");
  const canDismiss = onDismiss && both("success", "error", "canceled");
  const canClick = onTaskClick && both("success");

  // The ring shows how far along the task got. A failed task keeps its place.
  const ringValue =
    shown === "success"
      ? 100
      : shown === "pending" && !known
        ? undefined
        : shown === "queued" || shown === "canceled"
          ? 0
          : progress;

  // Your own words win: an error message, or a detail such as "12 of 40 MB".
  // A failed or canceled task says so, even if an old detail is still on it.
  const line =
    shown === "error"
      ? task.error || STATUS_TEXT.error
      : (shown !== "canceled" && task.detail) || STATUS_TEXT[shown];

  return (
    <div data-status={shown} {...focusKept} className="flex items-center gap-3">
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
            // The invisible `after` box makes the tap area 44px tall.
            className={cn(
              "relative block max-w-full text-start font-medium text-sm hover:underline after:absolute after:-inset-y-3 after:inset-x-0",
              buttonStyles,
            )}
          >
            <span className="block truncate">{task.name}</span>
          </button>
        ) : (
          <p className="truncate font-medium text-sm">{task.name}</p>
        )}
        <p
          className={cn(
            "mt-0.5 flex gap-2 text-butterui-muted text-xs",
            shown === "error" && "text-butterui-danger",
          )}
        >
          <span className="truncate">{line}</span>
          {shown === "pending" && known && (
            <span className="ms-auto tabular-nums">
              {Math.round(progress)}%
            </span>
          )}
        </p>
      </div>

      {/* 16px apart, so the 44px tap areas of the icon buttons don't overlap. */}
      <div className="flex shrink-0 items-center gap-4">
        {/* Your own action, such as Open or Undo. Always visible, because it's the next step. */}
        {task.action && (
          <button
            type="button"
            aria-label={`${task.action.label} ${task.name}`}
            onClick={(event) => {
              // The button may go away with this press, such as Undo.
              focusRow(event.currentTarget);
              task.action?.onClick(task);
            }}
            className={cn(textButtonStyles, "text-butterui-foreground")}
          >
            {task.action.label}
          </button>
        )}
        {canRetry && (
          <button
            type="button"
            aria-label={`Retry ${task.name}`}
            onClick={(event) => press(onRetry)(event.currentTarget)}
            className={cn(textButtonStyles, "text-butterui-danger")}
          >
            Retry
          </button>
        )}
        {canPause && (
          <IconButton
            label={`Pause ${task.name}`}
            onPress={press(onPause)}
            icon={<PauseIcon />}
          />
        )}
        {canResume && (
          <IconButton
            label={`Resume ${task.name}`}
            onPress={press(onResume)}
            icon={<PlayIcon />}
          />
        )}
        {canCancel && (
          <IconButton
            label={`Cancel ${task.name}`}
            onPress={press(onCancel)}
            icon={<XIcon />}
          />
        )}
        {canDismiss && (
          <IconButton
            label={`Dismiss ${task.name}`}
            // The row goes away, so focus the whole tray.
            onPress={press(onDismiss, focusTray)}
            icon={<XIcon />}
          />
        )}
      </div>

      <TaskTrayRing
        status={shown}
        value={ringValue}
        // Only a task that is under way is a progress bar.
        label={
          shown === "pending" || (shown === "paused" && known)
            ? task.name
            : undefined
        }
      />
    </div>
  );
});

const STATUS_TEXT: Record<Task["status"], string> = {
  queued: "Waiting",
  pending: "Working…",
  paused: "Paused",
  success: "Done",
  error: "Failed",
  canceled: "Canceled",
};

function IconButton({
  label,
  onPress,
  icon,
}: {
  label: string;
  onPress: (button: HTMLElement) => void;
  icon: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(event) => onPress(event.currentTarget)}
      className={iconButtonStyles}
    >
      {icon}
    </button>
  );
}

/**
 * Every button shrinks a little while it's pressed. Phones have no hover, so
 * this is how people feel that a tap worked. With reduced motion it dims.
 */
export const pressStyles =
  "transition-[scale] duration-150 active:scale-96 motion-reduce:transition-none motion-reduce:active:scale-100 motion-reduce:active:opacity-70";

// Tailwind 4 gives buttons the default arrow cursor, so every button here sets the hand.
const buttonStyles = cn(
  pressStyles,
  "cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2",
);

/** For short word buttons, such as Retry and Clear finished. */
export const textButtonStyles = cn(
  // The invisible `after` box makes the tap area 44px tall.
  "relative px-2 font-medium text-xs underline underline-offset-2",
  "after:absolute after:-inset-y-3.5 after:inset-x-0",
  buttonStyles,
);

const iconButtonStyles = cn(
  // 28px icon, plus 8px of invisible area on each side, makes 44px.
  "relative grid size-7 place-items-center text-butterui-muted hover:bg-butterui-raised hover:text-butterui-foreground [&_svg]:size-3.5",
  "after:absolute after:-inset-2",
  // With a mouse, the buttons appear when the row is hovered or focused. Touch screens always show them.
  "[@media(hover:hover)]:opacity-0 group-focus-within/row:opacity-100 group-hover/row:opacity-100",
  buttonStyles,
  // Small icons need a bigger change to be seen around a finger.
  "active:scale-90 active:bg-butterui-raised active:text-butterui-foreground",
);
