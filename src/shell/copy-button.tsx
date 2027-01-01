"use client";

import { track } from "@vercel/analytics";
import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

/** Copies a command or a prompt. The tick shows for a moment, and is read out. */
export function CopyButton({
  text,
  name,
  trackAs = name,
}: {
  text: string;
  /** What it copies, for screen readers. */
  name: string;
  /** The name in our copy counts, such as "dock". */
  trackAs?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      track("copy", { name: trackAs });
    } catch {
      // The browser said no. The text is on the page, so people can select it.
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Copy ${name}`}
        onClick={copy}
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-butterui-muted transition-colors hover:bg-butterui-raised hover:text-butterui-foreground focus-visible:outline-2 focus-visible:outline-butterui-ring"
      >
        {copied ? (
          <Check aria-hidden="true" className="size-4 text-butterui-success" />
        ) : (
          <Copy aria-hidden="true" className="size-4" />
        )}
      </button>
      <span role="status" className="sr-only">
        {copied && "Copied"}
      </span>
    </>
  );
}
