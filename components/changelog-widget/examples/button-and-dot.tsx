"use client";

import { GiftIcon } from "lucide-react";
import {
  ChangelogDot,
  ChangelogWidget,
} from "@/components/changelog-widget/changelog-widget";
import { sampleEntries } from "./parts/sample-entries";

/** Another look and icon for the button, other words, a count, and only the icon. */
export default function ChangelogButtonAndDot() {
  const shared = {
    entries: sampleEntries,
    lastSeenId: "faster-search",
    onLinkClick: (_href: string, event: { preventDefault: () => void }) =>
      event.preventDefault(),
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <ChangelogWidget
        {...shared}
        icon={<GiftIcon />}
        className="border border-butterui-border bg-butterui-surface"
      >
        Updates
      </ChangelogWidget>
      <ChangelogWidget
        {...shared}
        dot={
          <ChangelogDot className="h-5 w-auto min-w-5 bg-butterui-primary px-1.5 text-center text-butterui-primary-foreground text-xs leading-5">
            2
          </ChangelogDot>
        }
      />
      <ChangelogWidget {...shared}>
        <span className="sr-only">What's new</span>
      </ChangelogWidget>
    </div>
  );
}
