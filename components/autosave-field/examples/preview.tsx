"use client";

import { useRef, useState } from "react";
import {
  AutosaveField,
  type AutosaveStatus,
} from "@/components/autosave-field/autosave-field";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Your app saves the text and sets the status. Here the save is a short wait. */
function useFakeSave() {
  const [status, setStatus] = useState<AutosaveStatus>("idle");
  const saves = useRef(0);

  async function save(_value: string) {
    saves.current += 1;
    // Every third save fails, so the error state can be tried too.
    const fails = saves.current % 3 === 0;
    setStatus("pending");
    await wait(900);
    setStatus(fails ? "error" : "success");
    if (fails) return;
    await wait(1600);
    setStatus("idle");
  }
  return [status, save] as const;
}

/** The live example at the top of the docs page. */
export default function AutosaveFieldPreview() {
  const [nameStatus, saveName] = useFakeSave();
  const [noteStatus, saveNote] = useFakeSave();

  return (
    <div className="grid w-full max-w-xs gap-1.5">
      <AutosaveField
        label="Workspace name"
        defaultValue="Fieldwork Studio"
        status={nameStatus}
        onSave={saveName}
      />
      <AutosaveField
        multiline
        rows={1}
        label="Note"
        defaultValue="Kick-off is on Monday."
        status={noteStatus}
        onSave={saveNote}
        className="min-h-9"
      />
    </div>
  );
}
