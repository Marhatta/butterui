import type { ChangelogEntry } from "@/components/changelog-widget/changelog-widget";

/** What a made-up notes app has shipped, newest first. */
export const sampleEntries: ChangelogEntry[] = [
  {
    id: "dark-mode",
    date: "2026-12-28",
    title: "Dark mode",
    body: "Easier on the eyes at night. It follows your computer's setting, or you can choose it yourself.",
    image: {
      src: "/examples/changelog-widget/dark-mode.svg",
      alt: "The notes app, half in light colors and half in dark.",
    },
    href: "/changelog/dark-mode",
  },
  {
    id: "calendar",
    date: "2026-12-19",
    title: "See your notes on a calendar",
    body: "Give a note a date, and it shows up on that day.",
    image: {
      src: "/examples/changelog-widget/calendar.svg",
      alt: "A month with three days marked in gold.",
    },
    href: "/changelog/calendar",
  },
  {
    id: "faster-search",
    date: "2026-12-05",
    title: "Faster search",
    tag: "Improved",
    body: "Results show up while you type, even with thousands of notes.",
  },
  {
    id: "share",
    date: "2026-11-21",
    title: "Share a note with a link",
    body: "People can read it without an account.",
    href: "/changelog/share",
  },
];

/** The next thing they ship. */
export const nextEntry: ChangelogEntry = {
  id: "templates",
  date: "2027-01-01",
  title: "Start from a template",
  body: "Pick one for meetings, trips or recipes, and fill in the rest.",
  href: "/changelog/templates",
};
