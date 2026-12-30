import { useEffect, useState } from "react";
import { type Task, TaskTray } from "@/components/task-tray/task-tray";

const START: Task[] = [
  {
    id: "video",
    name: "before-and-after.mp4",
    status: "pending",
    progress: 34,
  },
  { id: "report", name: "test-report.html", status: "paused", progress: 64 },
  { id: "shot", name: "checkout.png", status: "success" },
];

/** Uploads that move along slowly, so the list looks like a real one. */
export function AppUploads() {
  const [tasks, setTasks] = useState(START);

  const change = (id: string, patch: Partial<Task>) =>
    setTasks((all) =>
      all.map((task) => (task.id === id ? { ...task, ...patch } : task)),
    );

  const working = tasks.some((task) => task.status === "pending");
  useEffect(() => {
    if (!working) return;
    const timer = setInterval(() => {
      setTasks((all) =>
        all.map((task) => {
          if (task.status !== "pending") return task;
          const progress = Math.min(100, (task.progress ?? 0) + 2);
          return progress < 100
            ? { ...task, progress }
            : { ...task, progress, status: "success" };
        }),
      );
    }, 700);
    return () => clearInterval(timer);
  }, [working]);

  return (
    <TaskTray
      tasks={tasks}
      autoCollapse={false}
      onPause={(task) => change(task.id, { status: "paused" })}
      onResume={(task) => change(task.id, { status: "pending" })}
      onRetry={(task) => change(task.id, { status: "pending", progress: 0 })}
    />
  );
}
