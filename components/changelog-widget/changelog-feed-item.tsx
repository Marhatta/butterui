import { LinkIcon } from "lucide-react";
import type { MouseEvent } from "react";
import { cn } from "@/lib/utils";
import { ChangelogEntryContent } from "./changelog-entry-content";
import { ChangelogImage } from "./changelog-image";
import { focusStyles } from "./changelog-styles";
import type { ChangelogEntry } from "./changelog-types";

export type ChangelogFeedItemProps = {
  entry: ChangelogEntry;
  /** The first one has a gold dot, like the button. */
  isNewest: boolean;
  headingLevel: 3 | 4;
  /** The address of this page. */
  changelogHref?: string;
  onLinkClick?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
};

/** One card on the full page. Its title links to itself, so people can share it. */
export function ChangelogFeedItem({
  entry,
  isNewest,
  headingLevel,
  changelogHref = "",
  onLinkClick,
}: ChangelogFeedItemProps) {
  const { id, title, href, image } = entry;
  const Heading = `h${headingLevel}` as const;
  const ownLink = `#${encodeURIComponent(id)}`;
  // In the panel, "Read more" can lead to the entry on this page. Here, people
  // are already reading it.
  const leadsHere = href === ownLink || href === changelogHref + ownLink;

  return (
    <li id={id} className="group/entry relative">
      {/* The dot sits on the line, which is 2.5rem to the side. */}
      <span
        aria-hidden
        className={cn(
          "absolute -start-10 top-8 hidden @3xl:block size-2.5 -translate-x-1/2 rounded-full rtl:translate-x-1/2",
          isNewest
            ? "bg-butterui-accent-fill"
            : "border border-butterui-muted bg-butterui-background",
        )}
      />
      <article
        className={cn(
          "wrap-anywhere overflow-hidden border border-butterui-border bg-butterui-surface",
          // The same corners as the panel.
          "rounded-[min(calc(var(--butterui-radius)*2),1.5rem)]",
          // The one a shared link leads to.
          "group-target/entry:border-butterui-accent-fill",
        )}
      >
        {image && (
          <ChangelogImage
            image={image}
            sizes="(max-width: 50rem) 100vw, 50rem"
            className="rounded-none border-0 border-b"
          />
        )}
        <div className="p-5 @3xl:p-6">
          <ChangelogEntryContent
            isPage
            entry={{
              ...entry,
              image: undefined,
              href: leadsHere ? undefined : href,
            }}
            title={
              <Heading className="text-balance font-semibold text-xl">
                <a
                  href={ownLink}
                  className={cn(
                    // `after`: a tap area at least 44px tall.
                    "group relative inline-block rounded-md after:absolute after:inset-x-0 after:-inset-y-2",
                    "transition-opacity duration-150 active:opacity-70 motion-reduce:transition-none",
                    focusStyles,
                  )}
                >
                  {title}
                  <LinkIcon
                    aria-hidden
                    className="ms-2 inline size-4 text-butterui-muted opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none"
                  />
                </a>
              </Heading>
            }
            onLinkClick={onLinkClick}
          />
        </div>
      </article>
    </li>
  );
}
