import type { Metadata } from "next";
import Link from "next/link";
import { entries, formatDate } from "@/app/changelog/_entries";
import { SITE_NAME } from "@/lib/site";
import { FeedLink } from "@/shell/feed-link";
import { TextLink } from "@/shell/links";
import { FEED_URL } from "@/shell/links-data";
import { PageShell } from "@/shell/page-shell";
import { PageTitle } from "@/shell/page-title";
import { Dot } from "@/shell/type";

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

export default function ChangelogPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-5 py-12">
        <PageTitle
          title={
            <>
              Changelog
              <Dot />
            </>
          }
        >
          New components and changes, newest first.
          <FeedLink className="ml-3" />
        </PageTitle>
        <ol>
          {entries.map((entry) => (
            <li
              key={`${entry.date} ${entry.title}`}
              className="grid gap-3 border-butterui-border border-t py-10 sm:grid-cols-[11rem_1fr]"
            >
              <time
                dateTime={entry.date}
                className="pt-1 text-butterui-muted text-sm"
              >
                {formatDate(entry.date)}
              </time>
              <div>
                <h2 className="font-heading text-xl">
                  <Link href={entry.href}>{entry.title}</Link>
                </h2>
                <p className="mt-3 mb-4 text-butterui-muted leading-relaxed">
                  {entry.body}
                </p>
                <TextLink href={entry.href}>
                  Read the docs
                  <span className="sr-only"> for {entry.title}</span> →
                </TextLink>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </PageShell>
  );
}
