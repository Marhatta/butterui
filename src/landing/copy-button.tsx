"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type CopyButtonProps = {
  /** The text that goes on the clipboard. */
  text: string;
  label: string;
  className?: string;
};

type State = "idle" | "copied" | "failed";

/** Copies text and says "Copied", or "Couldn't copy", for a moment. */
export function CopyButton({ text, label, className }: CopyButtonProps) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Stop the pending reset if the button goes away.
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    let next: State = "copied";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Blocked by the browser, or not a secure page. Say so, don't fail silently.
      next = "failed";
    }
    setState(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1600);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={cn(
          "outline-none focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-4",
          className,
        )}
      >
        {state === "copied"
          ? "Copied"
          : state === "failed"
            ? "Couldn't copy"
            : label}
      </button>
      <span role="status" className="sr-only">
        {state === "copied" && "Copied to clipboard"}
        {state === "failed" && "Couldn't copy to clipboard"}
      </span>
    </>
  );
}
