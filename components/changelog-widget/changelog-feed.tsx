import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type MouseEvent,
} from "react";
import { cn } from "@/lib/utils";
import { ChangelogEmpty } from "./changelog-empty";
import { ChangelogFeedItem } from "./changelog-feed-item";
import { ChangelogMonth } from "./changelog-month";
import { groupByMonth } from "./changelog-months";
import type { ChangelogEntry } from "./changelog-types";

export { ChangelogTag, type ChangelogTagProps } from "./changelog-tag";
export type { ChangelogEntry };

export type ChangelogFeedOwnProps = {
  /** The entries, newest first. It can be the same list as the widget's. */
  entries: ChangelogEntry[];
  /** The level of the months' headings. Entries are one level below. Use 3 if the feed sits under an `<h2>`. */
  headingLevel?: 2 | 3;
  /** The address of this page, the same as the widget's. "Read more" is left out on an entry that it would only lead back to. */
  changelogHref?: string;
  /** Called when people press "Read more". Call `event.preventDefault()` to use your own router in place of the link. */
  onLinkClick?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
};

export type ChangelogFeedProps = ChangelogFeedOwnProps &
  Omit<ComponentPropsWithoutRef<"div">, keyof ChangelogFeedOwnProps>;

/**
 * Every entry, by month, for a page of its own. Each one is a card with the
 * look of the panel. It takes the width you give it, and the page's title is
 * yours. Other props go to the box around it.
 */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const ChangelogFeed = forwardRef<HTMLDivElement, ChangelogFeedProps>(
  function ChangelogFeed(
    {
      entries,
      headingLevel = 2,
      changelogHref,
      onLinkClick,
      className,
      ...props
    },
    ref,
  ) {
    return (
      // `@container`: the months go beside the entries when the feed itself is
      // wide enough, not the screen.
      <div
        ref={ref}
        {...props}
        className={cn("@container w-full text-butterui-foreground", className)}
      >
        {entries.length === 0 && <ChangelogEmpty />}
        {groupByMonth(entries).map((month) => (
          <ChangelogMonth
            key={month.entries[0]?.id}
            name={month.name}
            headingLevel={headingLevel}
          >
            {month.entries.map((entry) => (
              <ChangelogFeedItem
                key={entry.id}
                entry={entry}
                isNewest={entry === entries[0]}
                headingLevel={headingLevel === 2 ? 3 : 4}
                changelogHref={changelogHref}
                onLinkClick={onLinkClick}
              />
            ))}
          </ChangelogMonth>
        ))}
      </div>
    );
  },
);
