import type { ReactNode } from "react";

export type TaskStatus =
  | "queued"
  | "pending"
  | "paused"
  | "success"
  | "error"
  | "canceled";

export type Task = {
  /** Unique in the list, and the same for the life of the task. */
  id: string;
  /** What people see, such as a file name. */
  name: string;
  status: TaskStatus;
  /** From 0 to 100. Leave it out while the length of the task is unknown. */
  progress?: number;
  /** Replaces the status word, for example "12 of 40 MB" or "2 min left". A failed or canceled task always says so. */
  detail?: string;
  /** Replaces "Failed" on a failed task, for example "File is too large". */
  error?: string;
  /** Shown in a small tile at the start of the row, such as a file type icon. */
  icon?: ReactNode;
  /** A button for the next step, such as "Open" on a finished upload or "Undo" on a canceled one. Shown in any status. */
  action?: { label: string; onClick: (task: Task) => void };
};

/** How many tasks have each status. Passed to `summary`. */
export type TaskCounts = Record<TaskStatus, number> & { total: number };

/** A corner of the screen. Start and end follow the reading direction. */
export type TrayCorner =
  | "top-start"
  | "top-end"
  | "bottom-start"
  | "bottom-end";

/** What people can do with a task. A button only shows if you pass its handler. */
export type TaskHandlers = {
  /** Makes the name of a finished task a button, for example to open the file. Named so it doesn't hide the native `onSelect` event of `<section>`. */
  onTaskClick?: (task: Task) => void;
  /** Shows a cancel button on waiting, running and paused tasks, and "Cancel all" below the list. Escape does the same. */
  onCancel?: (task: Task) => void;
  /** Shows a pause button on running tasks. */
  onPause?: (task: Task) => void;
  /** Shows a resume button on paused tasks. */
  onResume?: (task: Task) => void;
  /** Shows a Retry button on failed and canceled tasks, and "Retry failed" below the list. */
  onRetry?: (task: Task) => void;
  /** Shows a close button on finished tasks, "Clear finished" below the list, and a close button on the tray when everything is done. */
  onDismiss?: (task: Task) => void;
};
