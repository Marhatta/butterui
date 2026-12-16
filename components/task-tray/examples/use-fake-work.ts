"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import type { Task } from "@/components/task-tray/task-tray";

/** A pretend piece of work. In a real app, this is your upload, export or job. */
export type FakeJob = {
  name: string;
  /** How long it takes, in seconds. */
  seconds: number;
  /** Fails when it gets this far, from 0 to 100. Retrying succeeds. */
  failAt?: number;
  /** The message when it fails. */
  error?: string;
  /** Hides the progress, like work with no known length. */
  unknown?: boolean;
  icon?: ReactNode;
  /** The line under the name while it runs, such as "4 of 12 MB". */
  detail?: (progress: number) => string;
  /** Changes made to the task when it finishes, such as an Open action. */
  done?: Partial<Task>;
};

const TICK = 200;

/**
 * Runs pretend jobs for the real-world examples: at most `atOnce` run, the rest
 * wait. The handlers are made once, so the tray's rows can skip redrawing.
 */
export function useFakeWork({ atOnce = 2 }: { atOnce?: number } = {}) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const jobs = useRef(new Map<string, FakeJob>());
  // Progress of jobs with no known length, kept out of the task.
  const hidden = useRef(new Map<string, number>());
  const count = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTasks((current) => {
        let running = current.filter(
          (task) => task.status === "pending",
        ).length;
        return current.map((task) => {
          const job = jobs.current.get(task.id);
          if (!job) return task;
          if (task.status === "queued" && running < atOnce) {
            running += 1;
            hidden.current.set(task.id, 0);
            return {
              ...task,
              status: "pending",
              progress: job.unknown ? undefined : 0,
              detail: job.detail?.(0),
            };
          }
          if (task.status !== "pending") return task;

          const before = job.unknown
            ? (hidden.current.get(task.id) ?? 0)
            : (task.progress ?? 0);
          const next = Math.min(
            100,
            before + (100 * TICK) / (job.seconds * 1000),
          );
          hidden.current.set(task.id, next);

          if (job.failAt !== undefined && next >= job.failAt) {
            return {
              ...task,
              status: "error",
              error: job.error ?? "Something went wrong",
              detail: undefined,
            };
          }
          if (next >= 100) {
            return {
              ...task,
              status: "success",
              progress: 100,
              detail: undefined,
              ...job.done,
            };
          }
          return {
            ...task,
            progress: job.unknown ? undefined : next,
            detail: job.detail?.(next),
          };
        });
      });
    }, TICK);
    return () => clearInterval(timer);
  }, [atOnce]);

  const handlers = useMemo(() => {
    const update = (id: string, changes: Partial<Task>) =>
      setTasks((current) =>
        current.map((task) =>
          task.id === id ? { ...task, ...changes } : task,
        ),
      );
    const remove = (id: string) =>
      setTasks((current) => current.filter((task) => task.id !== id));

    return {
      update,
      remove,
      add(job: FakeJob, extra: Partial<Task> = {}) {
        count.current += 1;
        const id = `job-${count.current}`;
        jobs.current.set(id, job);
        setTasks((current) => [
          ...current,
          { id, name: job.name, status: "queued", icon: job.icon, ...extra },
        ]);
        return id;
      },
      cancel: (task: Task) =>
        update(task.id, { status: "canceled", detail: undefined }),
      pause: (task: Task) => update(task.id, { status: "paused" }),
      resume: (task: Task) => update(task.id, { status: "pending" }),
      retry: (task: Task) => {
        // The second try works.
        const job = jobs.current.get(task.id);
        if (job) job.failAt = undefined;
        update(task.id, { status: "queued", progress: 0, error: undefined });
      },
      dismiss: (task: Task) => remove(task.id),
      clear: () => setTasks([]),
    };
  }, []);

  return { tasks, ...handlers };
}
