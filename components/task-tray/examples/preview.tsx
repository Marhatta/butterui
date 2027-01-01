"use client";

import { FileTextIcon, FilmIcon, ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { type Task, TaskTray } from "@/components/task-tray/task-tray";

// In MB.
const VIDEO_SIZE = 42;

/** Three uploads, each in another state. */
function startTasks(): Task[] {
  return [
    {
      id: "launch-video",
      name: "Launch.mp4",
      icon: <FilmIcon />,
      status: "pending",
      progress: 40,
    },
    {
      id: "press-kit",
      name: "Press kit.pdf",
      icon: <FileTextIcon />,
      status: "error",
      progress: 18,
      error: "Offline",
    },
    {
      id: "team-photo",
      name: "Team photo.jpg",
      icon: <ImageIcon />,
      status: "success",
    },
  ];
}

/** Such as "18 of 42 MB". Only the video is ever on its way for long. */
const withSize = (task: Task): Task =>
  task.status === "pending" || task.status === "paused"
    ? {
        ...task,
        detail: `${Math.round(((task.progress ?? 0) / 100) * VIDEO_SIZE)} of ${VIDEO_SIZE} MB`,
      }
    : task;

const isWorking = (task: Task) =>
  task.status === "pending" || task.status === "paused";

/** The live example at the top of the docs page. */
export default function TaskTrayPreview() {
  const [tasks, setTasks] = useState(startTasks);

  const change = (id: string, patch: Partial<Task>) =>
    setTasks((all) =>
      all.map((task) => (task.id === id ? { ...task, ...patch } : task)),
    );

  // Your app does the work. Here a timer moves every running upload along.
  useEffect(() => {
    const timer = setInterval(() => {
      setTasks((all) =>
        all.map((task) => {
          if (task.status !== "pending") return task;
          const progress = Math.min(100, (task.progress ?? 0) + 5);
          return progress >= 100
            ? { ...task, progress, status: "success" }
            : { ...task, progress };
        }),
      );
    }, 400);
    return () => clearInterval(timer);
  }, []);

  // When nothing is running any more, starts again after a short rest.
  const finished = !tasks.some(isWorking);
  useEffect(() => {
    if (!finished) return;
    const timer = setTimeout(() => setTasks(startTasks()), 2800);
    return () => clearTimeout(timer);
  }, [finished]);

  return (
    <div className="w-full max-w-sm">
      <TaskTray
        tasks={tasks.map(withSize)}
        onPause={(task) => change(task.id, { status: "paused" })}
        onResume={(task) => change(task.id, { status: "pending" })}
        onCancel={(task) => change(task.id, { status: "canceled" })}
        onRetry={(task) => change(task.id, { status: "pending", progress: 0 })}
        onDismiss={(task) =>
          setTasks((all) => all.filter((one) => one.id !== task.id))
        }
        autoCollapse={false}
        // The list scrolls past this height.
        maxHeight={190}
      />
    </div>
  );
}
