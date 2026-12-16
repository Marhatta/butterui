"use client";

import { useEffect, useRef } from "react";
import { TaskTray } from "@/components/task-tray/task-tray";
import { useFakeUploads } from "./demo";

/** The live example at the top of the docs page. */
export default function TaskTrayPreview() {
  const uploads = useFakeUploads();
  const started = useRef(false);

  // Starts with three uploads, so there is something to see.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    uploads.add();
    uploads.add();
    uploads.add();
  }, []);

  return (
    <div className="w-full max-w-sm">
      <TaskTray
        tasks={uploads.tasks}
        onCancel={uploads.cancel}
        onPause={uploads.pause}
        onResume={uploads.resume}
        onRetry={uploads.retry}
        onDismiss={uploads.dismiss}
      />
    </div>
  );
}
