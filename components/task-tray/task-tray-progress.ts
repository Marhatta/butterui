import type { Task, TaskCounts, TaskStatus } from "./task-tray-types";

/** Waiting, running or paused, so there's still something to do. */
export function isUnfinished(status: TaskStatus) {
  return status === "queued" || status === "pending" || status === "paused";
}

export function countTasks(tasks: Task[]): TaskCounts {
  const counts: TaskCounts = {
    total: tasks.length,
    queued: 0,
    pending: 0,
    paused: 0,
    success: 0,
    error: 0,
    canceled: 0,
  };
  for (const task of tasks) counts[task.status] += 1;
  return counts;
}

/** One status for the whole tray. The same order as the header sentences. */
export function overallStatusOf(counts: TaskCounts): TaskStatus {
  if (counts.queued + counts.pending > 0) return "pending";
  if (counts.error > 0) return "error";
  if (counts.paused > 0) return "paused";
  if (counts.success > 0) return "success";
  return "canceled";
}

/** From 0 to 100, or undefined if it's unknown. NaN counts as unknown. */
export function knownProgressOf({ progress }: Task) {
  if (progress === undefined || !Number.isFinite(progress)) return undefined;
  return Math.min(100, Math.max(0, progress));
}

/**
 * One percent for the whole tray, or undefined while it's unknown. Canceled
 * tasks don't count.
 */
export function overallPercentOf(tasks: Task[]) {
  const amounts = tasks
    .filter((task) => task.status !== "canceled")
    .map(amountDone);
  const total = amounts.reduce<number>((sum, amount) => sum + (amount ?? 0), 0);

  // A task has started, and nothing says how far along it is.
  const isUnknown = total === 0 && amounts.includes(undefined);
  if (isUnknown || amounts.length === 0) return undefined;
  return total / amounts.length;
}

function amountDone(task: Task) {
  if (task.status === "queued") return 0;
  if (isUnfinished(task.status)) return knownProgressOf(task);
  // A failed task counts as finished, or the ring could never fill.
  return 100;
}
