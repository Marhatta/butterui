"use client";

import { TaskTray } from "@/components/task-tray/task-tray";
import { DemoButton } from "./parts/example-frame";
import { useFakeWork } from "./parts/use-fake-work";

/** The tray shows up in the corner of the screen, not in this box. */
export default function TaskTrayFloating() {
  const work = useFakeWork();

  function start() {
    work.add({ name: "holiday.jpg", seconds: 6 });
    work.add({ name: "beach.jpg", seconds: 9 });
  }

  return (
    <>
      <DemoButton onClick={start}>Upload two photos</DemoButton>
      <TaskTray
        tasks={work.tasks}
        onCancel={work.cancel}
        onDismiss={work.dismiss}
        draggable
      />
    </>
  );
}
