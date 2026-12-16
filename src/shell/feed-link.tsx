import { Rss } from "lucide-react";
import { cn } from "@/lib/utils";
import { FEED_URL } from "./links-data";

const HINT = "Get changelog updates in a feed reader";

/** A link to the changelog's feed. A plain link: the feed is a file. */
export function FeedLink({ className }: { className?: string }) {
  return (
    <a
      href={FEED_URL}
      title={HINT}
      aria-label={`RSS: ${HINT}`}
      className={cn(
        "inline-flex items-center gap-1.5 text-sm transition-colors hover:text-butterui-foreground",
        className,
      )}
    >
      <Rss aria-hidden="true" className="size-3.5" />
      RSS
    </a>
  );
}
