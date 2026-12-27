"use client";

import { LinkIcon } from "lucide-react";
import { useRef, useState } from "react";
import {
  AsyncButton,
  type AsyncButtonStatus,
} from "@/components/async-button/async-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Your app runs the task and sets the status. Here the task is a short wait. */
function useFakeTask(ms: number) {
  const [status, setStatus] = useState<AsyncButtonStatus>("idle");
  const runs = useRef(0);

  async function run() {
    runs.current += 1;
    // Every third run fails, so the error state can be tried too.
    const fails = runs.current % 3 === 0;
    setStatus("pending");
    await wait(ms);
    setStatus(fails ? "error" : "success");
    if (fails) return;
    await wait(1600);
    setStatus("idle");
  }
  return [status, run] as const;
}

/** The live example at the top of the docs page. */
export default function AsyncButtonPreview() {
  const [publish, runPublish] = useFakeTask(1400);
  const [copy, runCopy] = useFakeTask(800);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <AsyncButton
        status={publish}
        onClick={runPublish}
        pendingLabel="Publishing"
        successLabel="Published"
      >
        Publish
      </AsyncButton>
      <AsyncButton status={copy} onClick={runCopy}>
        <LinkIcon />
        Copy link
      </AsyncButton>
    </div>
  );
}
