"use client";

import { useState } from "react";
import { GhostField } from "@/components/ghost-field/ghost-field";

const LINES = [
  "Thanks for getting in touch.",
  "Let me know if you have any questions.",
  "I'll get back to you by Friday.",
];

/** Completes the line being written. */
function complete(text: string) {
  const line = text.split("\n").at(-1) ?? "";
  const match = line && LINES.find((item) => item.startsWith(line));
  if (!match) return undefined;

  // The suggestion is the whole text, so the earlier lines come first.
  const earlier = text.slice(0, text.length - line.length);
  return earlier + match;
}

export default function GhostFieldTextarea() {
  const [text, setText] = useState("Hi Ada,\n\nThanks");

  return (
    <div className="w-full max-w-sm">
      <GhostField
        multiline
        rows={5}
        label="Message"
        value={text}
        onChange={(event) => setText(event.target.value)}
        suggestion={complete(text)}
      />
    </div>
  );
}
