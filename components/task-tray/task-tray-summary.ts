import type { TaskCounts } from "./task-tray-types";

/**
 * The two lines in the header. What needs attention comes first: running
 * tasks, then failures, then paused ones. The rest goes under it.
 */
export function summarize(counts: TaskCounts) {
  const { queued, pending, paused, success, error, canceled } = counts;
  const activeCount = queued + pending;

  /** For example "1 failed, 2 done". Leaves out what the title already says. */
  function listOthers(wordInTitle?: string) {
    const countByWord = {
      failed: error,
      paused,
      waiting: queued,
      done: success,
      canceled,
    };
    return Object.entries(countByWord)
      .filter(([word, count]) => count > 0 && word !== wordInTitle)
      .map(([word, count]) => `${count} ${word}`)
      .join(", ");
  }

  if (activeCount > 0)
    return {
      title: `Working on ${countInWords(activeCount)}`,
      detail: listOthers(),
    };
  if (error > 0)
    return { title: `${error} failed`, detail: listOthers("failed") };
  if (paused > 0)
    return { title: `${paused} paused`, detail: listOthers("paused") };
  if (success > 0) {
    const others = listOthers("done");
    return {
      title: "All done",
      detail: countInWords(success) + (others && `, ${others}`),
    };
  }
  return { title: "Canceled", detail: "" };
}

const countInWords = (count: number) =>
  `${count} ${count === 1 ? "task" : "tasks"}`;
