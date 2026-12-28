import { useCallback, useRef, useState } from "react";
import { importantWordOf, isCounted } from "./follow-tail-rows";

type News = {
  newRows: number;
  /** Whether anything arrived, including text added to the last row. */
  hasNew: boolean;
  /** The first new row that's marked as important. */
  importantRow: HTMLElement | null;
  /** What it is, such as "error", and how many of those there are. */
  importantWord: string;
  importantRows: number;
};

const NOTHING: News = {
  newRows: 0,
  hasNew: false,
  importantRow: null,
  importantWord: "",
  importantRows: 0,
};

/** Counts the rows that arrive below people while they read something above. */
export function useNewRows(content: HTMLElement | null) {
  const [news, setNews] = useState(NOTHING);
  // A WeakSet doesn't keep removed rows in memory.
  const seen = useRef(new WeakSet<Node>());
  const seenAny = useRef(false);
  // Text was added to a row that people have already seen.
  const textAdded = useRef(false);

  const see = useCallback((rows: Iterable<Node>) => {
    for (const row of rows) {
      seen.current.add(row);
      seenAny.current = true;
    }
  }, []);

  const seeAll = useCallback(() => {
    if (content) see(content.children);
    textAdded.current = false;
    setNews(NOTHING);
  }, [content, see]);

  /** People see this row now, so they have passed the ones before it too. */
  const seeUpTo = useCallback(
    (row: Element | null) => {
      const passed: Element[] = [];
      let next = row;
      while (next && !seen.current.has(next)) {
        passed.push(next);
        next = next.previousElementSibling;
      }
      see(passed);
    },
    [see],
  );

  /**
   * Counts again, and returns the first new row. `grew` says that there's more
   * below than before.
   */
  const count = useCallback(
    (grew: boolean) => {
      if (!content) return null;
      // The first rows of an empty list are where people start, not news.
      if (!seenAny.current) see(content.children);

      // Only rows after one that people have seen are new. Rows before it are
      // older ones that loaded above.
      const rows = [...content.children];
      const firstSeen = rows.findIndex((row) => seen.current.has(row));
      // If every row they saw is gone, that's -1, and all of these are new.
      const fresh = rows
        .slice(firstSeen + 1)
        .filter(isCounted)
        .filter((row) => !seen.current.has(row));
      const newRows = fresh.length;

      const importantRow = fresh.find(importantWordOf) ?? null;
      const importantWord = importantRow ? importantWordOf(importantRow) : "";
      const importantRows = importantWord
        ? fresh.filter((row) => importantWordOf(row) === importantWord).length
        : 0;

      // It got longer without a new row, so the last row must have grown.
      if (grew && newRows === 0) textAdded.current = true;
      const hasNew = newRows > 0 || textAdded.current;
      setNews({ newRows, hasNew, importantRow, importantWord, importantRows });
      return fresh[0] ?? null;
    },
    [content, see],
  );

  return { news, see, seeAll, seeUpTo, count };
}
