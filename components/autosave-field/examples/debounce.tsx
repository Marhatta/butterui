"use client";

import { useState } from "react";
import {
  AutosaveField,
  type AutosaveStatus,
} from "@/components/autosave-field/autosave-field";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Example({ debounceMs }: { debounceMs: number }) {
  const [status, setStatus] = useState<AutosaveStatus>("idle");

  async function save(_value: string) {
    setStatus("pending");
    await wait(600);
    setStatus("success");
  }

  return (
    <AutosaveField
      label={`Saves after ${debounceMs}ms`}
      debounceMs={debounceMs}
      status={status}
      onSave={save}
    />
  );
}

export default function AutosaveFieldDebounce() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <Example debounceMs={300} />
      <Example debounceMs={2000} />
    </div>
  );
}
