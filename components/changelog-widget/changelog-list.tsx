"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ChangelogItem } from "./changelog-item";
import { countNew } from "./changelog-new";
import { focusStyles } from "./changelog-styles";
import type { ChangelogEntry } from "./changelog-types";

export type ChangelogListProps = {
  entries: ChangelogEntry[];
  lastSeenId?: string;
  onLinkClick?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
  onClose: () => void;
};

/** The entries, newest first. It scrolls when they don't fit. */
export function ChangelogList({
  entries,
  lastSeenId,
  onLinkClick,
  onClose,
}: ChangelogListProps) {
  // What they had seen when the list first showed. Your app saves the new one as
  // the panel closes, and "New" has to stay on the rows while it fades out.
  const [seenBefore] = useState(lastSeenId);
  const newCount = countNew(entries, seenBefore);

  const list = useRef<HTMLOListElement>(null);

  // The browser puts focus on the dialog, where the arrow keys do nothing. From
  // there it moves to the list, so they scroll right away. Focus that's
  // somewhere else stays there.
  useEffect(() => {
    const dialog = list.current?.closest("dialog");
    if (dialog && document.activeElement === dialog)
      list.current?.focus({ preventScroll: true });
  }, []);

  return (
    <ol
      ref={list}
      aria-label="Updates"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a list that scrolls has to take focus, or the keyboard can't scroll it.
      tabIndex={0}
      className={cn(
        "min-h-0 flex-auto overflow-y-auto overscroll-contain [scrollbar-width:thin]",
        focusStyles,
        "focus-visible:-outline-offset-2",
      )}
    >
      {entries.map((entry, index) => (
        <ChangelogItem
          key={entry.id}
          entry={entry}
          isNew={index < newCount}
          onLinkClick={onLinkClick}
          onClose={onClose}
        />
      ))}
    </ol>
  );
}
