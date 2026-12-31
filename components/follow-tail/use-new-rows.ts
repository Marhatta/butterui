import { useRef, useState } from "react";
import { importantLabelOf, isCounted } from "./follow-tail-rows";

export type News = {
  newRowCount: number;
  /** Whether anything arrived, including text added to the last row. */
  hasNew: boolean;
  /** The first new row that's marked as important. */
  importantRow: HTMLElement | null;
  /** What it is, such as "error", and how many of those there are. */
  importantLabel: string;
  importantRowCount: number;
};

const NO_NEWS: News = {
  newRowCount: 0,
  hasNew: false,
  importantRow: null,
  importantLabel: "",
  importantRowCount: 0,
};

/** Counts the rows that arrive below people while they read something above. */
export function useNewRows(content: HTMLElement | null) {
  const [news, setNews] = useState(NO_NEWS);
  // A WeakSet doesn't keep removed rows in memory.
  const seenRows = useRef(new WeakSet<Node>());
  const hasSeenAnyRow = useRef(false);
  // Text was added to a row that people have already seen.
  const wasTextAdded = useRef(false);

  function markSeen(rows: Iterable<Node>) {
    for (const row of rows) {
      seenRows.current.add(row);
      hasSeenAnyRow.current = true;
    }
  }

  function markAllSeen() {
    if (content) markSeen(content.children);
    wasTextAdded.current = false;
    setNews(NO_NEWS);
  }

  /** People see this row now, so they have passed the ones before it too. */
  function markSeenUpTo(row: Element | null) {
    const passedRows: Element[] = [];
    let currentRow = row;
    while (currentRow && !seenRows.current.has(currentRow)) {
      passedRows.push(currentRow);
      currentRow = currentRow.previousElementSibling;
    }
    markSeen(passedRows);
  }

  /**
   * Counts again, and returns the first new row. `hasGrown` says that there's more
   * below than before.
   */
  function countNewRows(hasGrown: boolean) {
    if (!content) return null;
    // The first rows of an empty list are where people start, not news.
    if (!hasSeenAnyRow.current) markSeen(content.children);

    // Only rows after one that people have seen are new. Rows before it are
    // older ones that loaded above.
    const rows = [...content.children];
    const firstSeenIndex = rows.findIndex((row) => seenRows.current.has(row));
    // If every row they saw is gone, that's -1, and all of these are new.
    const unseenRows = rows
      .slice(firstSeenIndex + 1)
      .filter(isCounted)
      .filter((row) => !seenRows.current.has(row));

    // It got longer without a new row, so the last row must have grown.
    if (hasGrown && unseenRows.length === 0) wasTextAdded.current = true;
    setNews({
      newRowCount: unseenRows.length,
      hasNew: unseenRows.length > 0 || wasTextAdded.current,
      ...findImportantRows(unseenRows),
    });
    return unseenRows[0] ?? null;
  }

  return {
    news,
    markSeen,
    markAllSeen,
    markSeenUpTo,
    countNewRows,
  };
}

/** The first important row, and how many have the same label. */
function findImportantRows(rows: HTMLElement[]) {
  const importantRow = rows.find(importantLabelOf) ?? null;
  const importantLabel = importantRow ? importantLabelOf(importantRow) : "";
  const importantRowCount = importantLabel
    ? rows.filter((row) => importantLabelOf(row) === importantLabel).length
    : 0;
  return { importantRow, importantLabel, importantRowCount };
}
