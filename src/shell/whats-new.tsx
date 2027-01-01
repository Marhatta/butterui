"use client";

import { entries } from "@/app/changelog/_entries";
import { toUpdate } from "@/app/changelog/_to-update";
import { ChangelogWidget } from "@/components/changelog-widget/changelog-widget";
import { CHANGELOG_URL } from "../lib/urls";
import { useLastSeen } from "./use-last-seen";
import { useRouterLinks } from "./use-router-links";

// The changelog page has the rest.
const SHOWN = 6;

const updates = entries.slice(0, SHOWN).map(toUpdate);

/** ButterUI's own changelog widget, in the top bar of the docs. */
export function WhatsNew({ className }: { className?: string }) {
  const openLink = useRouterLinks();
  const [lastSeenId, setLastSeenId] = useLastSeen(updates[0]?.id);

  return (
    <ChangelogWidget
      entries={updates}
      lastSeenId={lastSeenId}
      onSeen={setLastSeenId}
      changelogHref={CHANGELOG_URL}
      onLinkClick={openLink}
      className={className}
    >
      {/* Only the icon where the bar is short. Screen readers still get the words. */}
      <span className="max-lg:sr-only">What's new</span>
    </ChangelogWidget>
  );
}
