import { useState } from "react";
import {
  AutosaveField,
  type AutosaveStatus,
} from "@/components/autosave-field/autosave-field";

/** Notes that save as people type. Saving here is only a short wait. */
export function AppNotes() {
  const [status, setStatus] = useState<AutosaveStatus>("idle");

  function save() {
    setStatus("pending");
    setTimeout(() => setStatus("success"), 700);
  }

  return (
    <AutosaveField
      multiline
      label="Notes"
      rows={3}
      defaultValue="Prices use a special space before the euro sign."
      status={status}
      onSave={save}
    />
  );
}
