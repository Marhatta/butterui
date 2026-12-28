"use client";

import { useState } from "react";
import { GhostField } from "@/components/ghost-field/ghost-field";

const TITLES = [
  "Plan the spring release",
  "Plan the team offsite",
  "Review the pricing page",
  "Write the welcome email",
];

/** The first title that starts with the text. */
function complete(text: string) {
  const start = text.toLowerCase();
  if (!text) return undefined;
  return TITLES.find((item) => item.toLowerCase().startsWith(start));
}

/** The live example at the top of the docs page. */
export default function GhostFieldPreview() {
  const [title, setTitle] = useState("Plan the");

  return (
    <div className="w-full max-w-xs">
      <GhostField
        label="Task"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        suggestion={complete(title)}
        placeholder="Plan, Review or Write…"
        autoComplete="off"
      />
    </div>
  );
}
