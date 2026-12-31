"use client";

import { ImageIcon } from "lucide-react";
import { useState } from "react";
import { type TaskCounts, TaskTray } from "@/components/task-tray/task-tray";
import { DemoButton, ExampleFrame } from "./parts/example-frame";
import { useFakeWork } from "./parts/use-fake-work";

/** Every prop: a photo gallery uploading pictures. */
export default function PhotoUploads() {
  const work = useFakeWork({ atOnce: 3 });
  const [floating, setFloating] = useState(false);
  const [opened, setOpened] = useState<string | null>(null);

  const addPhotos = (count: number) => {
    for (let i = 0; i < count; i += 1) {
      const size = 4 + ((work.tasks.length + i) % 5) * 3;
      work.add({
        name: `IMG_${2040 + work.tasks.length + i}.heic`,
        seconds: size / 2,
        failAt: i === 2 ? 55 : undefined,
        error: "Upload interrupted",
        icon: <ImageIcon />,
        detail: (progress) =>
          `${Math.round((progress * size) / 100)} of ${size} MB`,
        done: {
          action: { label: "View", onClick: (task) => setOpened(task.name) },
        },
      });
    }
  };

  return (
    <ExampleFrame
      controls={
        <>
          <DemoButton onClick={() => addPhotos(5)}>Upload 5 photos</DemoButton>
          <DemoButton onClick={() => setFloating(!floating)}>
            {floating ? "Put it back" : "Float it (bottom left)"}
          </DemoButton>
        </>
      }
      note={opened && `Opened ${opened}`}
    >
      <TaskTray
        tasks={work.tasks}
        onCancel={work.cancel}
        onPause={work.pause}
        onResume={work.resume}
        onRetry={work.retry}
        onDismiss={work.dismiss}
        onTaskClick={(task) => setOpened(task.name)}
        summary={summarizePhotos}
        maxHeight="15rem"
        autoCollapse
        draggable={floating}
        defaultCorner="bottom-start"
      />
    </ExampleFrame>
  );
}

function summarizePhotos(counts: TaskCounts) {
  const left = counts.queued + counts.pending + counts.paused;
  if (left > 0) {
    return {
      title: `Uploading ${left} ${left === 1 ? "photo" : "photos"}`,
      detail:
        counts.error > 0
          ? `${counts.error} ${counts.error === 1 ? "needs" : "need"} another try`
          : "Keep this tab open",
    };
  }
  if (counts.error > 0) return { title: `${counts.error} didn't upload` };
  return {
    title: "Photos uploaded",
    detail: `${counts.success} added to your library`,
  };
}
