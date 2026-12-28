"use client";

import { useState } from "react";
import { GhostField, GhostHint } from "@/components/ghost-field/ghost-field";

/** The usual hint, a restyled one, and none. */
export default function GhostFieldHint() {
  const [first, setFirst] = useState("Quarterly");
  const [second, setSecond] = useState("Quarterly");
  const [third, setThird] = useState("Quarterly");

  return (
    <div className="grid w-full max-w-xs gap-4">
      <GhostField
        label="The usual hint"
        value={first}
        onChange={(event) => setFirst(event.target.value)}
        suggestion="Quarterly report"
      />
      <GhostField
        label="Your own hint"
        value={second}
        onChange={(event) => setSecond(event.target.value)}
        suggestion="Quarterly report"
        hint={<GhostHint className="rounded-full">→</GhostHint>}
      />
      <GhostField
        label="No hint"
        value={third}
        onChange={(event) => setThird(event.target.value)}
        suggestion="Quarterly report"
        hint={false}
      />
    </div>
  );
}
