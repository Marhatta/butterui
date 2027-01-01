import { formatMonth } from "./changelog-dates";
import type { ChangelogEntry } from "./changelog-types";

export type ChangelogMonthGroup = {
  /** Such as "December 2026". Empty for a date that can't be read. */
  name: string;
  entries: ChangelogEntry[];
};

/** Puts entries of the same month together, in the order they came in. */
export function groupByMonth(entries: ChangelogEntry[]) {
  const groups: ChangelogMonthGroup[] = [];

  for (const entry of entries) {
    const name = formatMonth(entry.date);
    const last = groups.at(-1);
    // A date that can't be read stays with the entry above it.
    if (last && (last.name === name || !name)) last.entries.push(entry);
    else groups.push({ name, entries: [entry] });
  }
  return groups;
}
