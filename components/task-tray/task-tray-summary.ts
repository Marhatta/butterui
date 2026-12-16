import type { TaskCounts } from "./task-tray";

const tasks = (count: number) => (count === 1 ? "task" : "tasks");

/**
 * The two lines in the header. What needs attention comes first: running
 * tasks, then failures, then paused ones. The rest goes under it.
 */
export function summarize(counts: TaskCounts) {
  const { queued, pending, paused, success, error, canceled } = counts;
  const active = queued + pending;

  if (active > 0) {
    return {
      title: `Working on ${active} ${tasks(active)}`,
      detail: join([
        error > 0 && `${error} failed`,
        paused > 0 && `${paused} paused`,
        queued > 0 && `${queued} waiting`,
        success > 0 && `${success} done`,
        canceled > 0 && `${canceled} canceled`,
      ]),
    };
  }
  if (error > 0) {
    return {
      title: `${error} failed`,
      detail: join([
        paused > 0 && `${paused} paused`,
        success > 0 && `${success} done`,
        canceled > 0 && `${canceled} canceled`,
      ]),
    };
  }
  if (paused > 0) {
    return {
      title: `${paused} paused`,
      detail: join([
        success > 0 && `${success} done`,
        canceled > 0 && `${canceled} canceled`,
      ]),
    };
  }
  if (success > 0) {
    return {
      title: "All done",
      detail: join([
        `${success} ${tasks(success)}`,
        canceled > 0 && `${canceled} canceled`,
      ]),
    };
  }
  return { title: "Canceled", detail: "" };
}

const join = (parts: (string | false)[]) => parts.filter(Boolean).join(", ");
