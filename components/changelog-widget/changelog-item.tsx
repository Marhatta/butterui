import type { MouseEvent } from "react";
import { cn } from "@/lib/utils";
import { ChangelogEntryContent } from "./changelog-entry-content";
import type { ChangelogEntry } from "./changelog-types";

export type ChangelogItemProps = {
  entry: ChangelogEntry;
  isNew: boolean;
  onLinkClick?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
  onClose: () => void;
};

/** One entry in the panel. New ones say so, and have a bolder title. */
export function ChangelogItem({
  entry,
  isNew,
  onLinkClick,
  onClose,
}: ChangelogItemProps) {
  return (
    <li className="wrap-anywhere border-butterui-border border-b p-4 last:border-b-0">
      <ChangelogEntryContent
        entry={entry}
        title={
          <h3
            className={cn("text-sm", isNew ? "font-semibold" : "font-medium")}
          >
            {entry.title}
          </h3>
        }
        isNew={isNew}
        onLinkClick={onLinkClick}
        onClose={onClose}
      />
    </li>
  );
}
