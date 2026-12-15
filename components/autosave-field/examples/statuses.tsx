"use client";

import { AutosaveField } from "@/components/autosave-field/autosave-field";

const STATUSES = ["idle", "pending", "success", "error"] as const;

export default function AutosaveFieldStatuses() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      {STATUSES.map((status) => (
        <AutosaveField
          key={status}
          label={status}
          defaultValue="Butter"
          status={status}
          onSave={() => {}}
        />
      ))}
    </div>
  );
}
