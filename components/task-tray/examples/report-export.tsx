"use client";

import { FileSpreadsheetIcon } from "lucide-react";
import { TaskTray } from "@/components/task-tray/task-tray";
import { DemoButton, ExampleFrame } from "./parts/example-frame";
import { useFakeWork } from "./parts/use-fake-work";

/** The fewest props: one export, nothing else. */
export default function ReportExport() {
  const work = useFakeWork();

  return (
    <ExampleFrame
      controls={
        <DemoButton
          onClick={() =>
            work.add({
              name: "Q4-revenue.csv",
              seconds: 4,
              unknown: true,
              icon: <FileSpreadsheetIcon />,
              done: {
                detail: "2.4 MB",
                action: { label: "Download", onClick: () => {} },
              },
            })
          }
        >
          Export CSV
        </DemoButton>
      }
    >
      <TaskTray tasks={work.tasks} />
    </ExampleFrame>
  );
}
