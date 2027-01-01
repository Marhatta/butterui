"use client";

import {
  ChangelogFeed,
  type ChangelogFeedProps,
} from "@/components/changelog-widget/changelog-feed";
import { useRouterLinks } from "@/shell/use-router-links";

/** Every entry, in ButterUI's own changelog component. */
export function Updates({ entries }: Pick<ChangelogFeedProps, "entries">) {
  return <ChangelogFeed entries={entries} onLinkClick={useRouterLinks()} />;
}
