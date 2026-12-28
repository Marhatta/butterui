"use client";

import { useEffect, useState } from "react";
import { GhostField } from "@/components/ghost-field/ghost-field";

const SENTENCES = [
  "The meeting is moved to Thursday at 10.",
  "The report is ready for review.",
  "We shipped the new search page today.",
];

/** Stands in for your server or AI model. It answers after a short wait. */
async function fetchSuggestion(text: string) {
  await new Promise((resolve) => setTimeout(resolve, 250));
  if (!text) return undefined;
  return SENTENCES.find((item) => item.startsWith(text));
}

export default function GhostFieldAsync() {
  const [text, setText] = useState("The meeting");
  const [suggestion, setSuggestion] = useState<string>();

  useEffect(() => {
    let current = true;

    // Asks once typing pauses.
    const timer = setTimeout(async () => {
      const answer = await fetchSuggestion(text);
      // A late answer for older text is thrown away.
      if (current) setSuggestion(answer);
    }, 200);

    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [text]);

  return (
    <div className="w-full max-w-sm">
      <GhostField
        label="Status update"
        value={text}
        onChange={(event) => setText(event.target.value)}
        // An empty field has nothing to complete yet.
        suggestion={text ? suggestion : undefined}
        autoComplete="off"
      />
    </div>
  );
}
