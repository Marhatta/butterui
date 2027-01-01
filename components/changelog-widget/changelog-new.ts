import type { ChangelogEntry } from "./changelog-types";

/**
 * How many entries are new: the ones above the last one people saw. The list
 * is newest first. If nothing was seen yet, or that entry has left the list,
 * all of them are new.
 */
export function countNew(entries: ChangelogEntry[], lastSeenId?: string) {
  const index = entries.findIndex(({ id }) => id === lastSeenId);
  return index === -1 ? entries.length : index;
}
