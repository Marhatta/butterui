"use client";

import { track } from "@vercel/analytics";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// The text Fumadocs puts in its copy buttons, on code blocks and on the page.
const isCopy = (button: Element) =>
  /Copy (Text|Markdown)/.test(button.textContent ?? "");

/** Counts copy clicks on docs pages, so we learn which components people take. */
export function TrackCopies() {
  const pathname = usePathname();
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const button = (event.target as Element).closest("button");
      if (!button || !isCopy(button)) return;
      // The last part of the address, such as "task-tray".
      track("copy", { name: pathname.split("/").pop() ?? "docs" });
    }
    // Capture, so the button still has its name from before the click.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pathname]);
  return null;
}
