import { useState } from "react";
import {
  AsyncButton,
  type AsyncButtonStatus,
} from "@/components/async-button/async-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Merges the fix. Merging here is only a short wait. */
export function AppMerge() {
  const [status, setStatus] = useState<AsyncButtonStatus>("idle");

  async function merge() {
    setStatus("pending");
    await wait(1400);
    setStatus("success");
    await wait(1800);
    setStatus("idle");
  }

  return (
    <AsyncButton
      status={status}
      onClick={merge}
      pendingLabel="Merging"
      successLabel="Merged"
      className="w-full"
    >
      Merge the fix
    </AsyncButton>
  );
}
