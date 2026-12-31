"use client";

import { RefreshCwIcon } from "lucide-react";
import { TaskTray } from "@/components/task-tray/task-tray";
import { DemoButton, ExampleFrame } from "./parts/example-frame";
import { useFakeWork } from "./parts/use-fake-work";

/** A narrow sidebar: syncing folders. */
export default function SidebarSync() {
  const work = useFakeWork({ atOnce: 3 });

  return (
    <ExampleFrame
      controls={
        <DemoButton
          onClick={() =>
            ["Documents", "Design files", "Invoices 2025"].forEach(
              (name, i) => {
                work.add({
                  name,
                  seconds: 2 + i * 2,
                  icon: <RefreshCwIcon />,
                  detail: (progress) =>
                    `${Math.round(progress * 1.3)} of 130 files`,
                  done: { detail: "Up to date" },
                });
              },
            )
          }
        >
          Sync 3 folders
        </DemoButton>
      }
    >
      <aside className="w-60 rounded-xl border border-butterui-border border-dashed p-2">
        <p className="mb-2 px-2 text-butterui-muted text-xs">Sidebar</p>
        <TaskTray
          tasks={work.tasks}
          defaultOpen={false}
          onDismiss={work.dismiss}
          autoDismiss
        />
      </aside>
    </ExampleFrame>
  );
}
