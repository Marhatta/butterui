import {
  type ChangelogEntry,
  ChangelogFeed,
} from "@/components/changelog-widget/changelog-feed";

const entries: ChangelogEntry[] = [
  {
    id: "week-view",
    date: "2026-12-28",
    title: "See your notes on a calendar",
    tag: "Feature",
    body: "Give a note a date, and it shows up on that day.",
    image: {
      src: "/examples/changelog-widget/calendar.svg",
      alt: "A month with three days marked in gold.",
    },
    details: (
      <ul className="list-disc space-y-1 ps-5">
        <li>Drag a note to another day to move it.</li>
        <li>Repeat a note every week or month.</li>
        <li>Share one calendar with your team.</li>
      </ul>
    ),
  },
  {
    id: "search-as-you-type",
    date: "2026-12-05",
    title: "Results while you type",
    tag: "Improved",
    body: "Search is fast, even with thousands of notes.",
  },
  {
    id: "undo-in-tables",
    date: "2026-11-21",
    title: "Undo works in tables",
    tag: "Fixed",
    body: "Press it after you delete a row, and the row comes back.",
  },
];

/** The list for a changelog page. The page's title is your own. */
export default function ChangelogFullPage() {
  return (
    <div className="w-full max-w-2xl text-left">
      <p className="mb-5 font-semibold text-2xl">Changelog</p>
      <ChangelogFeed entries={entries} headingLevel={3} />
    </div>
  );
}
