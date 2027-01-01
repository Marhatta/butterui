"use client";

import { type Task, TaskTray } from "@/components/task-tray/task-tray";

const TASKS: Task[] = [
  { id: "1", name: "Q4 report.pdf", status: "success" },
  { id: "2", name: "Customers.csv", status: "pending", progress: 40 },
  { id: "3", name: "Invoices.zip", status: "queued" },
];

export default function TaskTraySummary() {
  return (
    <div className="w-full max-w-sm">
      <TaskTray
        aria-label="Uploads"
        tasks={TASKS}
        summary={(counts) => ({
          title: `Exporting ${counts.pending + counts.queued} files`,
          detail: `${counts.success} of ${counts.total} ready`,
        })}
      />
    </div>
  );
}
