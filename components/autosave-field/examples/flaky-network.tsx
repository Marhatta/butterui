"use client";

import { useRef, useState } from "react";
import {
  AutosaveField,
  type AutosaveStatus,
} from "@/components/autosave-field/autosave-field";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Meeting notes on a bad connection. Every second save fails, so you can see
 * "You're offline" and press Retry. Nothing typed is lost.
 */
export default function AutosaveFieldFlaky() {
  const [status, setStatus] = useState<AutosaveStatus>("idle");
  const saves = useRef(0);

  async function save() {
    setStatus("pending");
    await wait(900);
    saves.current += 1;
    setStatus(saves.current % 2 === 0 ? "error" : "success");
  }

  return (
    <div className="w-full max-w-sm">
      <AutosaveField
        multiline
        label="Meeting notes"
        placeholder="Type, pause, then type again."
        status={status}
        errorLabel="You're offline"
        onSave={save}
      />
    </div>
  );
}
