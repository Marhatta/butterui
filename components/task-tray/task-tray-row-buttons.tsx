import { PauseIcon, PlayIcon, XIcon } from "lucide-react";
import { IconButton, TextButton } from "./task-tray-buttons";
import type { Task, TaskHandlers, TaskStatus } from "./task-tray-types";

/** What people can do with one task. */
export function TaskTrayRowButtons({
  task,
  shownStatus,
  onCancel,
  onPause,
  onResume,
  onRetry,
  onDismiss,
}: TaskHandlers & { task: Task; shownStatus: TaskStatus }) {
  const { name, action } = task;

  // A button has to fit both what the row shows and the real status, which can
  // be a moment ahead. A finished task must never still offer Cancel.
  const isInStatus = (...statuses: TaskStatus[]) =>
    statuses.includes(shownStatus) && statuses.includes(task.status);

  return (
    // 16px apart, so the 44px tap areas of the icon buttons don't overlap.
    <div className="flex shrink-0 items-center gap-4">
      {/* Your own action, such as Open or Undo. Always visible, because it's the next step. */}
      {action && (
        <TextButton
          label={`${action.label} ${name}`}
          focusFirst="li"
          onPress={() => action.onClick(task)}
          className="text-butterui-foreground"
        >
          {action.label}
        </TextButton>
      )}
      {onRetry && isInStatus("error", "canceled") && (
        <TextButton
          label={`Retry ${name}`}
          focusFirst="li"
          onPress={() => onRetry(task)}
          className="text-butterui-danger"
        >
          Retry
        </TextButton>
      )}
      {onPause && isInStatus("pending") && (
        <IconButton
          label={`Pause ${name}`}
          focusFirst="li"
          onPress={() => onPause(task)}
        >
          <PauseIcon />
        </IconButton>
      )}
      {onResume && isInStatus("paused") && (
        <IconButton
          label={`Resume ${name}`}
          focusFirst="li"
          onPress={() => onResume(task)}
        >
          <PlayIcon />
        </IconButton>
      )}
      {onCancel && isInStatus("queued", "pending", "paused") && (
        <IconButton
          label={`Cancel ${name}`}
          focusFirst="li"
          onPress={() => onCancel(task)}
        >
          <XIcon />
        </IconButton>
      )}
      {onDismiss && isInStatus("success", "error", "canceled") && (
        <IconButton
          label={`Dismiss ${name}`}
          // The whole row goes away.
          focusFirst="section"
          onPress={() => onDismiss(task)}
        >
          <XIcon />
        </IconButton>
      )}
    </div>
  );
}
