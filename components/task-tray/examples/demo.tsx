"use client";

import { FileImageIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  type Task,
  type TaskStatus,
  TaskTray,
} from "@/components/task-tray/task-tray";

export default function TaskTrayDemo() {
  const [fails, setFails] = useState(false);
  const [slow, setSlow] = useState(false);
  const [dark, setDark] = useState(false);
  const [floating, setFloating] = useState(false);
  const uploads = useFakeUploads({ fails, slow });

  return (
    <div
      className={`${dark ? "dark " : ""}flex min-h-screen flex-col gap-6 bg-butterui-background p-6 text-butterui-foreground`}
    >
      <div className="flex flex-wrap items-center gap-x-4">
        <button
          type="button"
          onClick={() => {
            for (let i = 0; i < 8; i += 1) uploads.add();
          }}
          className="min-h-11 rounded-(--butterui-radius) border border-butterui-border px-4 text-sm focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2"
        >
          Add 8
        </button>
        <button
          type="button"
          onClick={uploads.add}
          className="min-h-11 rounded-(--butterui-radius) bg-butterui-primary px-4 text-butterui-primary-foreground text-sm focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2"
        >
          Add upload
        </button>
        <Toggle label="Make them fail" checked={fails} onChange={setFails} />
        <Toggle label="Slow uploads" checked={slow} onChange={setSlow} />
        <Toggle label="Dark" checked={dark} onChange={setDark} />
        <Toggle
          label="Float and drag"
          checked={floating}
          onChange={setFloating}
        />
      </div>

      <section className="flex max-w-sm flex-col gap-2">
        <h2 className="text-butterui-muted text-sm">
          Try it. Two uploads run at once, and the rest wait.
        </h2>
        <TaskTray
          tasks={uploads.tasks}
          // Floats in a corner. Drag or throw it to another one.
          draggable={floating}
          onCancel={uploads.cancel}
          onPause={uploads.pause}
          onResume={uploads.resume}
          onRetry={uploads.retry}
          onDismiss={uploads.dismiss}
        />
      </section>

      <section className="flex max-w-sm flex-col gap-2">
        <h2 className="text-butterui-muted text-sm">
          Starts closed, as a pill. It follows the uploads above.
        </h2>
        <TaskTray
          tasks={uploads.tasks}
          defaultOpen={false}
          autoCollapse={false}
          onCancel={uploads.cancel}
          onPause={uploads.pause}
          onResume={uploads.resume}
          onRetry={uploads.retry}
          onDismiss={uploads.dismiss}
        />
      </section>

      <section className="flex max-w-sm flex-col gap-2">
        <h2 className="text-butterui-muted text-sm">Empty</h2>
        <TaskTray tasks={[]} />
      </section>

      <section className="flex max-w-sm flex-col gap-2">
        <h2 className="text-butterui-muted text-sm">
          Every status, fixed. No buttons, because no handlers are passed.
        </h2>
        <TaskTray
          tasks={[
            { id: "1", name: "queued.jpg", status: "queued" },
            {
              id: "2",
              name: "a-very-long-file-name-that-does-not-fit-in-the-tray-at-all.jpg",
              status: "pending",
              progress: 45,
            },
            { id: "3", name: "unknown-length.jpg", status: "pending" },
            { id: "7", name: "paused.jpg", status: "paused", progress: 30 },
            {
              id: "8",
              name: "too-big.jpg",
              status: "error",
              error: "File is too large",
            },
            { id: "4", name: "success.jpg", status: "success" },
            { id: "5", name: "error.jpg", status: "error" },
            { id: "6", name: "canceled.jpg", status: "canceled" },
          ]}
        />
      </section>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

type Options = { fails?: boolean; slow?: boolean };

/**
 * Pretends to upload files, so the examples have something to show. In your
 * app, this is where you would call your real upload code. At most two
 * uploads run at once, and the rest wait.
 */
export function useFakeUploads({ fails = false, slow = false }: Options = {}) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const count = useRef(0);
  const sizes = useRef(new Map<string, number>());

  // Every 200ms: move running uploads forward, then start waiting ones.
  useEffect(() => {
    const timer = setInterval(() => {
      setTasks((current) => {
        let running = current.filter(
          (task) => task.status === "pending",
        ).length;
        return current.map((task) => {
          if (task.status === "queued" && running < 2) {
            running += 1;
            return { ...task, status: "pending", progress: 0 };
          }
          if (task.status !== "pending") return task;

          const next = (task.progress ?? 0) + (slow ? 1 : 6);
          if (fails && next > 60) {
            return { ...task, status: "error", error: "Connection lost" };
          }
          if (next >= 100) {
            return {
              ...task,
              status: "success",
              progress: 100,
              detail: undefined,
            };
          }
          const size = sizes.current.get(task.id) ?? 10;
          const sent = Math.round((next * size) / 100);
          return { ...task, progress: next, detail: `${sent} of ${size} MB` };
        });
      });
    }, 200);
    return () => clearInterval(timer);
  }, [fails, slow]);

  function add() {
    count.current += 1;
    // Read now. The update below runs later, when the count may have moved on.
    const number = count.current;
    const id = `file-${number}`;
    sizes.current.set(id, 5 + ((number * 7) % 36));
    setTasks((current) => [
      ...current,
      {
        id,
        name: `photo-${number}.jpg`,
        status: "queued",
        icon: <FileImageIcon />,
      },
    ]);
  }

  // Made once, so the tray's rows can skip redrawing. Your handlers should
  // stay the same between renders too, for example with useCallback.
  const handlers = useMemo(() => {
    const update = (id: string, status: TaskStatus) =>
      setTasks((current) =>
        current.map((task) =>
          task.id === id
            ? {
                ...task,
                status,
                error: undefined,
                progress: status === "queued" ? 0 : task.progress,
              }
            : task,
        ),
      );
    return {
      cancel: (task: Task) => update(task.id, "canceled"),
      pause: (task: Task) => update(task.id, "paused"),
      resume: (task: Task) => update(task.id, "pending"),
      retry: (task: Task) => update(task.id, "queued"),
      dismiss: (task: Task) =>
        setTasks((current) => current.filter((item) => item.id !== task.id)),
    };
  }, []);

  return { tasks, add, ...handlers };
}
