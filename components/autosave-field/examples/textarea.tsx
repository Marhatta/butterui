"use client";

import { useState } from "react";
import {
  AutosaveField,
  type AutosaveStatus,
} from "@/components/autosave-field/autosave-field";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function AutosaveFieldTextarea() {
  const [status, setStatus] = useState<AutosaveStatus>("idle");

  async function save(_value: string) {
    setStatus("pending");
    await wait(1000);
    setStatus("success");
  }

  return (
    <div className="w-full max-w-sm">
      <AutosaveField
        multiline
        label="Notes"
        placeholder="Write anything. It saves when you pause."
        status={status}
        onSave={save}
        // Grows with the text, in browsers that support it.
        className="field-sizing-content"
      />
    </div>
  );
}
