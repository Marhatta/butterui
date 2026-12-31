"use client";

import { FileVideoIcon } from "lucide-react";
import { useState } from "react";
import { TaskTray } from "@/components/task-tray/task-tray";
import { DemoButton, ExampleFrame } from "./parts/example-frame";
import { useFakeWork } from "./parts/use-fake-work";

/** Controlled open, pause and resume: a video editor rendering clips. */
export default function VideoRendering() {
  const work = useFakeWork({ atOnce: 1 });
  const [open, setOpen] = useState(true);

  const render = (name: string, seconds: number) =>
    work.add({
      name,
      seconds,
      icon: <FileVideoIcon />,
      detail: (progress) => {
        const left = Math.ceil(((100 - progress) / 100) * seconds);
        return `${left}s left`;
      },
      done: { detail: "Saved to Exports" },
    });

  return (
    <ExampleFrame
      controls={
        <>
          <DemoButton
            onClick={() => {
              render("intro.mp4", 8);
              render("interview-cut.mp4", 12);
            }}
          >
            Render 2 videos
          </DemoButton>
          <DemoButton onClick={() => setOpen(!open)}>
            {open ? "Hide queue" : "Show queue"}
          </DemoButton>
        </>
      }
    >
      <TaskTray
        tasks={work.tasks}
        open={open}
        onOpenChange={setOpen}
        autoCollapse={false}
        onPause={work.pause}
        onResume={work.resume}
        onCancel={work.cancel}
        onDismiss={work.dismiss}
        summary={(counts) => ({
          title:
            counts.pending + counts.queued > 0
              ? `Rendering ${counts.pending + counts.queued} of ${counts.total}`
              : counts.paused > 0
                ? "Rendering paused"
                : "Renders finished",
        })}
      />
    </ExampleFrame>
  );
}
