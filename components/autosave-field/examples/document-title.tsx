"use client";

import { useState } from "react";
import {
  AutosaveField,
  type AutosaveStatus,
} from "@/components/autosave-field/autosave-field";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A document title in an editor. Only a label, the status and onSave. */
export default function AutosaveFieldDocumentTitle() {
  const [status, setStatus] = useState<AutosaveStatus>("idle");

  async function save() {
    setStatus("pending");
    await wait(600);
    setStatus("success");
  }

  return (
    <div className="w-full max-w-sm">
      <AutosaveField
        label="Title"
        defaultValue="Untitled document"
        status={status}
        onSave={save}
      />
    </div>
  );
}
