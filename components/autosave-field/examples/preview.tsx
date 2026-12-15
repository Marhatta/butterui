"use client";

import { useState } from "react";
import {
  AutosaveField,
  type AutosaveStatus,
} from "@/components/autosave-field/autosave-field";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The live example at the top of the docs page. */
export default function AutosaveFieldPreview() {
  const [status, setStatus] = useState<AutosaveStatus>("idle");

  // Your app saves the text and sets the status. Here the save is a short wait.
  async function save(_value: string) {
    setStatus("pending");
    await wait(1000);
    setStatus("success");
  }

  return (
    <div className="w-full max-w-xs">
      <AutosaveField
        label="Project name"
        defaultValue="Butter"
        status={status}
        onSave={save}
      />
    </div>
  );
}
