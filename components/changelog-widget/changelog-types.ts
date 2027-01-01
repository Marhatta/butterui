import type { ReactNode } from "react";

export type ChangelogEntry = {
  /** Unique in the list, and the same for the life of the entry. It's also what "last seen" points at. */
  id: string;
  /** What changed, such as "Dark mode". */
  title: string;
  /** When it shipped. A `Date`, or text such as "2026-12-16". Shown in UTC, so it is the same day for everyone. */
  date: Date | string | number;
  /** A line or two about it. */
  body?: ReactNode;
  /** The rest of the story. Only the full page shows it, under `body`. */
  details?: ReactNode;
  /**
   * A picture or screenshot. The `alt` text is needed, so people who can't see
   * it know what it shows. With `srcSet`, such as "small.webp 400w, big.webp
   * 1600w", the browser takes the size that fits, and the picture stays sharp.
   */
  image?: { src: string; alt: string; srcSet?: string };
  /** Where "Read more" goes. */
  href?: string;
  /** What kind of change it is, such as "Fixed". Text gets our label. Pass a `ChangelogTag` for another color, or any element of your own. */
  tag?: ReactNode;
  /** For big news: the panel opens by itself, once, while this entry is new. */
  autoOpen?: boolean;
};

/** Where loading the entries stands. */
export type ChangelogStatus = "pending" | "success" | "error";
