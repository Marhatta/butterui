"use client";

import { FileTextIcon } from "lucide-react";
import { TaskTray } from "@/components/task-tray/task-tray";
import { DemoButton, ExampleFrame } from "./parts/example-frame";
import { useFakeWork } from "./parts/use-fake-work";

/** Failures: importing contacts from files, in a right-side panel. */
export default function ContactImport() {
  const work = useFakeWork({ atOnce: 4 });

  const importFiles = () => {
    const files = [
      "customers-2024.csv",
      "newsletter.csv",
      "leads-march.xlsx",
      "events.csv",
      "partners.csv",
      "old-crm-export.csv",
      "webinar.csv",
      "trade-show.xlsx",
    ];
    files.forEach((name, index) => {
      work.add({
        name,
        seconds: 2 + (index % 3),
        failAt: index % 3 === 1 ? 40 + index * 5 : undefined,
        error: index === 1 ? "Row 12 has no email" : "Wrong column names",
        icon: <FileTextIcon />,
        detail: (progress) => `${Math.round(progress * 4.2)} contacts`,
        done: { detail: "420 contacts added" },
      });
    });
  };

  return (
    <ExampleFrame
      controls={<DemoButton onClick={importFiles}>Import 8 files</DemoButton>}
    >
      <div className="flex justify-end">
        <TaskTray
          tasks={work.tasks}
          align="end"
          maxHeight={200}
          onCancel={work.cancel}
          onRetry={work.retry}
          onDismiss={work.dismiss}
          className="w-80"
        />
      </div>
    </ExampleFrame>
  );
}
