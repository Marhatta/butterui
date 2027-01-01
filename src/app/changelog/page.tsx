import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";
import { FEED_URL } from "@/lib/urls";
import { Dot } from "@/shell/dot";
import { FeedLink } from "@/shell/feed-link";
import { PageShell } from "@/shell/page-shell";
import { entries } from "./_entries";
import { PageRow } from "./_page-row";
import { toUpdate } from "./_to-update";
import { Updates } from "./_updates";

export const metadata: Metadata = {
  title: "Changelog",
  description: "New ButterUI components and changes, newest first.",
  alternates: {
    canonical: "/changelog",
    types: { "application/rss+xml": FEED_URL },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "Changelog",
    description: "New ButterUI components and changes, newest first.",
    url: "/changelog",
    images: "/opengraph-image",
  },
};

// Here, a row with the page's name takes the place of "Read more".
const updates = entries.map(({ href, ...entry }) => ({
  ...toUpdate(entry),
  details: href && <PageRow href={href} />,
}));

export default function ChangelogPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-5xl px-5 pb-8">
        <header className="pt-8 pb-14">
          <h1 className="font-heading text-title">
            Changelog
            <Dot />
          </h1>
          <p className="mt-2 text-butterui-muted">
            New components and changes, newest first.
            <FeedLink className="ml-3" />
          </p>
        </header>
        <Updates entries={updates} />
      </div>
    </PageShell>
  );
}
