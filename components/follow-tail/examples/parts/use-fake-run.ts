import {
  FileTextIcon,
  PencilIcon,
  SearchIcon,
  TerminalIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { Step } from "./agent-step";

/** Text that's written word by word, or a step that takes some time. */
type Part = string | (Omit<Step, "running"> & { time: number });

export type Row =
  | { id: number; type: "text"; text: string }
  | ({ id: number; type: "step" } & Step);

const SCRIPT: Part[] = [
  "I'll look for the test first, then run it to see what breaks.",
  {
    icon: SearchIcon,
    title: "Search for “checkout”",
    result: "6 files",
    time: 900,
  },
  {
    icon: FileTextIcon,
    title: "Read checkout.test.ts",
    result: "84 lines",
    time: 800,
  },
  {
    icon: FileTextIcon,
    title: "Read cart.ts",
    result: "52 lines",
    time: 1500,
  },
  {
    icon: FileTextIcon,
    title: "Read format-price.ts",
    result: "18 lines",
    time: 2200,
  },
  {
    icon: TerminalIcon,
    title: "pnpm test checkout",
    result: "1 failed",
    failed: true,
    lines: ["  23 passed", "  expected  12,50 €", "- received  12,50\u00a0€"],
    time: 2600,
  },
  "Found it. The two prices look the same, but one has a special space before the euro sign that never wraps. The test compares them letter by letter, so it fails.",
  {
    icon: PencilIcon,
    title: "Edit format-price.ts",
    result: "+3 −1",
    lines: [
      "- return euro.format(price);",
      "+ return euro",
      "+   .format(price)",
      '+   .replace(/\\s/g, " ");',
    ],
    time: 1500,
  },
  {
    icon: TerminalIcon,
    title: "pnpm test",
    result: "212 passed",
    time: 2400,
  },
  {
    icon: TerminalIcon,
    title: "pnpm typecheck",
    result: "No errors",
    time: 1800,
  },
  "All tests pass now. Prices always use a normal space, so they look the same in every browser. I only changed format-price.ts, and the checkout page didn't need any changes.",
];

/** The first steps are done already, so there is something to see at once. */
const START = 4;

/** How long each word takes, in milliseconds. */
const WORD_TIME = 45;

// Splits after each space, so every word keeps the space behind it.
const wordsOf = (text: string) => text.split(/(?<=\s)/);

/**
 * Plays a script, so the demo looks like a real agent. In your app, the rows
 * come from your server.
 */
export function useFakeRun() {
  // The part it's on, and how many of its words are written.
  const [{ at, words }, setProgress] = useState({ at: START, words: 0 });
  const part = SCRIPT[at];
  const running = part !== undefined;

  useEffect(() => {
    if (part === undefined) return;
    const isText = typeof part === "string";
    const isWriting = isText && words < wordsOf(part).length;
    const next = isWriting
      ? { at, words: words + 1 }
      : { at: at + 1, words: 0 };
    const timer = setTimeout(
      () => setProgress(next),
      isText ? WORD_TIME : part.time,
    );
    return () => clearTimeout(timer);
  }, [part, at, words]);

  const rows = SCRIPT.slice(0, at + 1).map((item, id): Row => {
    const isCurrent = id === at;
    if (typeof item !== "string") {
      return { id, type: "step", ...item, running: isCurrent };
    }
    const text = isCurrent ? wordsOf(item).slice(0, words).join("") : item;
    return { id, type: "text", text };
  });

  return {
    rows,
    running,
    skip: () => setProgress({ at: SCRIPT.length, words: 0 }),
    restart: () => setProgress({ at: 0, words: 0 }),
  };
}
