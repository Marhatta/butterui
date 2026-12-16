"use client";

import { useState } from "react";
import {
  AutosaveField,
  type AutosaveStatus,
} from "@/components/autosave-field/autosave-field";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Profile settings. Each field saves on its own and shows its own status. */
export default function AutosaveFieldProfile() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <SavedField
        label="Display name"
        defaultValue="Ada Kim"
        hint={'"admin" is already taken. Try it.'}
        taken="admin"
      />
      <SavedField
        label="Website"
        type="url"
        placeholder="https://"
        hint="Shown on your public profile."
      />
      <SavedField label="Bio" multiline debounceMs={1200} maxLength={160} />
    </div>
  );
}

function SavedField({
  hint,
  multiline,
  taken,
  ...props
}: {
  label: string;
  hint?: string;
  multiline?: boolean;
  /** A value the server would refuse, to show a failed save with its reason. */
  taken?: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
  debounceMs?: number;
  maxLength?: number;
}) {
  const [status, setStatus] = useState<AutosaveStatus>("idle");
  const hintId = `${props.label}-hint`.replace(/\s/g, "-").toLowerCase();

  async function save(value: string) {
    setStatus("pending");
    await wait(700); // Save to your API here.
    setStatus(value === taken ? "error" : "success");
  }

  const shared = {
    ...props,
    status,
    onSave: save,
    // The only way this pretend save fails.
    errorLabel: "That name is taken",
    // Your own help text keeps working: the status is added to it.
    "aria-describedby": hint ? hintId : undefined,
  };

  return (
    <div>
      {multiline ? (
        <AutosaveField {...shared} multiline />
      ) : (
        <AutosaveField {...shared} />
      )}
      {hint && (
        <p id={hintId} className="text-butterui-muted text-xs">
          {hint}
        </p>
      )}
    </div>
  );
}
