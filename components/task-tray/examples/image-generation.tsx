"use client";

import { SparklesIcon } from "lucide-react";
import { useCallback } from "react";
import { type Task, TaskTray } from "@/components/task-tray/task-tray";
import { DemoButton, ExampleFrame } from "./parts/example-frame";
import { useFakeWork } from "./parts/use-fake-work";

/** Undo: generating images from prompts. */
export default function ImageGeneration() {
  const work = useFakeWork({ atOnce: 1 });
  const prompts = [
    "A lighthouse at dawn",
    "Cat astronaut, oil painting",
    "Tiny house in a forest",
  ];

  // Canceling offers Undo, which puts the prompt back in the queue.
  const cancel = useCallback(
    (task: Task) =>
      work.update(task.id, {
        status: "canceled",
        action: {
          label: "Undo",
          onClick: (canceled) =>
            work.update(canceled.id, {
              status: "queued",
              progress: 0,
              action: undefined,
            }),
        },
      }),
    [work.update],
  );

  return (
    <ExampleFrame
      controls={
        <DemoButton
          onClick={() =>
            prompts.forEach((name) => {
              work.add({
                name,
                seconds: 3,
                unknown: true,
                icon: <SparklesIcon />,
                done: { detail: "4 images" },
              });
            })
          }
        >
          Generate 3
        </DemoButton>
      }
    >
      <TaskTray
        tasks={work.tasks}
        defaultOpen={false}
        autoCollapse={false}
        onCancel={cancel}
        onDismiss={work.dismiss}
      />
    </ExampleFrame>
  );
}
