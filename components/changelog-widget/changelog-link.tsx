// Needed here, because `ChangelogFeed` can also run on the server.
"use client";

import type { MouseEvent, ReactNode } from "react";
import { safeHref } from "@/components/butterui/safe-href";
import { cn } from "@/lib/utils";
import { focusStyles, pressStyles } from "./changelog-styles";

export type ChangelogLinkProps = {
  href: string;
  onLinkClick?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
  /** Closes the panel. There is none on a full page. */
  onClose?: () => void;
  className?: string;
  children: ReactNode;
};

/** A link in an entry. A press closes the panel, and your router can take over. */
export function ChangelogLink({
  href,
  onLinkClick,
  onClose,
  className,
  children,
}: ChangelogLinkProps) {
  // Links often come from a database, and some run code.
  const safe = safeHref(href);
  if (!safe) return null;

  return (
    <a
      href={safe}
      onClick={(event) => {
        onLinkClick?.(safe, event);
        // With one of these keys, the page opens in a new tab and people stay here.
        const isNewTab = event.metaKey || event.ctrlKey || event.shiftKey;
        if (!isNewTab) onClose?.();
      }}
      className={cn(
        "relative inline-flex min-h-6 items-center gap-1 rounded-md font-medium text-butterui-accent text-sm hover:underline hover:underline-offset-4",
        // Makes the tap area 44px tall.
        "after:absolute after:inset-x-0 after:-inset-y-2.5",
        pressStyles,
        focusStyles,
        className,
      )}
    >
      {children}
    </a>
  );
}
