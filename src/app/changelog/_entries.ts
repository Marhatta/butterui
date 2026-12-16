/*
 * What changed, newest first. The changelog page and its RSS feed both read
 * this list, so add a release here once.
 */

export type Entry = {
  /** Year, month and day, such as "2026-12-16". */
  date: string;
  title: string;
  body: string;
  /** The docs page to read more. */
  href: string;
};

export const entries: Entry[] = [
  {
    date: "2026-12-16",
    title: "Task tray",
    body: "A list of background tasks, such as uploads, with progress, pause, cancel and retry. It shrinks to a small pill and can be moved between corners.",
    href: "/docs/components/task-tray",
  },
  {
    date: "2026-12-15",
    title: "Autosave field",
    body: "A text field that saves when you pause typing, and shows saving, saved or failed.",
    href: "/docs/components/autosave-field",
  },
  {
    date: "2026-12-13",
    title: "Async button",
    body: "A button that shows idle, pending, success and error, and blocks double clicks.",
    href: "/docs/components/async-button",
  },
];

/** "16 December 2026", the same on the server and in every time zone. */
export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(date));
}
