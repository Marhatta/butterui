import type { MouseEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { formatEntryDate } from "./changelog-dates";
import { ChangelogImage } from "./changelog-image";
import { ChangelogLink } from "./changelog-link";
import { ChangelogTag } from "./changelog-tag";
import type { ChangelogEntry } from "./changelog-types";

export type ChangelogEntryContentProps = {
  entry: ChangelogEntry;
  /** The heading. On the full page it's also a link. */
  title: ReactNode;
  isNew?: boolean;
  /** On the full page everything is a size bigger. */
  isPage?: boolean;
  onLinkClick?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
  onClose?: () => void;
};

/**
 * What's in an entry: when, what, a line about it, a picture and a link. The
 * panel and the full page both use it, so a change here shows up in both.
 */
export function ChangelogEntryContent({
  entry,
  title,
  isNew = false,
  isPage = false,
  onLinkClick,
  onClose,
}: ChangelogEntryContentProps) {
  const { body, details, image, href, tag } = entry;
  const { text, dateTime } = formatEntryDate(entry.date);
  const textStyles = cn(
    "text-butterui-muted",
    isPage ? "text-base" : "text-sm",
  );

  return (
    <div className={cn("flex flex-col", isPage ? "gap-2" : "gap-1")}>
      <div
        className={cn(
          "flex flex-wrap items-center gap-2 text-butterui-muted",
          isPage ? "text-sm" : "text-xs",
        )}
      >
        {isNew && (
          <span className="font-semibold text-butterui-accent">New</span>
        )}
        {text && (
          // The server may write dates in another language than the browser.
          <time dateTime={dateTime} suppressHydrationWarning>
            {text}
          </time>
        )}
        {typeof tag === "string" ? <ChangelogTag>{tag}</ChangelogTag> : tag}
      </div>
      {title}
      {body && <div className={textStyles}>{body}</div>}
      {image && (
        <ChangelogImage
          image={image}
          // As wide as the panel, or the screen on a phone.
          sizes="(max-width: 40rem) 100vw, 24rem"
          className="mt-2"
        />
      )}
      {isPage && details && <div className={textStyles}>{details}</div>}
      {href && (
        <ChangelogLink
          href={href}
          onLinkClick={onLinkClick}
          onClose={onClose}
          className="mt-1 self-start"
        >
          Read more <span className="sr-only">about {entry.title}</span>
        </ChangelogLink>
      )}
    </div>
  );
}
