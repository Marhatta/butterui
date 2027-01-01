import type { MouseEvent, PointerEvent } from "react";
import { ChangelogEmpty } from "./changelog-empty";
import { ChangelogError } from "./changelog-error";
import { ChangelogFooter } from "./changelog-footer";
import { ChangelogHeader } from "./changelog-header";
import { ChangelogList } from "./changelog-list";
import { ChangelogSkeleton } from "./changelog-skeleton";
import type { ChangelogEntry, ChangelogStatus } from "./changelog-types";

export type ChangelogContentProps = {
  titleId: string;
  entries: ChangelogEntry[];
  status: ChangelogStatus;
  onRetry?: () => void;
  lastSeenId?: string;
  changelogHref?: string;
  onLinkClick?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
  isSheet: boolean;
  startDrag?: (event: PointerEvent) => void;
  onClose: () => void;
};

/** What's inside the panel: the title, the entries and the link to all of them. */
export function ChangelogContent({
  titleId,
  entries,
  status,
  onRetry,
  lastSeenId,
  changelogHref,
  onLinkClick,
  isSheet,
  startDrag,
  onClose,
}: ChangelogContentProps) {
  const isEmpty = entries.length === 0;

  return (
    <>
      <ChangelogHeader
        titleId={titleId}
        isSheet={isSheet}
        startDrag={startDrag}
        onClose={onClose}
      />
      {status === "error" && (
        <ChangelogError isCompact={!isEmpty} onRetry={onRetry} />
      )}
      {isEmpty && status === "pending" && <ChangelogSkeleton />}
      {isEmpty && status === "success" && <ChangelogEmpty />}
      {!isEmpty && (
        <ChangelogList
          entries={entries}
          lastSeenId={lastSeenId}
          onLinkClick={onLinkClick}
          onClose={onClose}
        />
      )}
      {changelogHref && (
        <ChangelogFooter
          href={changelogHref}
          onLinkClick={onLinkClick}
          onClose={onClose}
        />
      )}
    </>
  );
}
