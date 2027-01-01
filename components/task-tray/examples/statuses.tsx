"use client";

import { FileImageIcon } from "lucide-react";
import { type Task, TaskTray } from "@/components/task-tray/task-tray";

const TASKS: Task[] = [
  { id: "1", name: "queued.jpg", status: "queued" },
  { id: "2", name: "known-length.jpg", status: "pending", progress: 45 },
  { id: "3", name: "unknown-length.jpg", status: "pending" },
  { id: "4", name: "paused.jpg", status: "paused", progress: 30 },
  { id: "5", name: "success.jpg", status: "success" },
  { id: "6", name: "error.jpg", status: "error", progress: 60 },
  { id: "7", name: "canceled.jpg", status: "canceled" },
  {
    id: "8",
    name: "detail-and-icon.jpg",
    status: "pending",
    progress: 70,
    detail: "28 of 40 MB",
    icon: <FileImageIcon />,
  },
  { id: "9", name: "too-big.jpg", status: "error", error: "File is too large" },
];

export default function TaskTrayStatuses() {
  return (
    <div className="w-full max-w-sm">
      <TaskTray
        aria-label="Every status"
        tasks={TASKS}
        maxHeight="24rem"
        onCancel={() => {}}
        onPause={() => {}}
        onResume={() => {}}
        onRetry={() => {}}
        onDismiss={() => {}}
      />
    </div>
  );
}
