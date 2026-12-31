import type { Entry } from "../catalog";

const words = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/**
 * The words of a search, lowercased. "  Auto  save " gives auto and save, and
 * so does "auto-save", so a docs slug works too.
 */
export function termsOf(query: string): string[] {
  return words(query);
}

/** True when the letters of `term` appear in `text` in order, with gaps. */
function inOrder(text: string, term: string) {
  let at = 0;
  for (const letter of text) if (letter === term[at]) at += 1;
  return at === term.length;
}

/** How well one word of the search fits one component. 0 means not at all. */
function scoreTerm(entry: Entry, term: string): number {
  const name = entry.name.toLowerCase();
  // Lowercased here, so a keyword such as "macOS" still matches.
  const keywords = entry.keywords.map((word) => word.toLowerCase());
  if (name.startsWith(term)) return 100;
  if (words(name).some((word) => word.startsWith(term))) return 80;
  if (name.includes(term)) return 50;
  if (keywords.some((word) => word.startsWith(term))) return 40;
  if (entry.category.toLowerCase().startsWith(term)) return 30;
  if (keywords.some((word) => word.includes(term))) return 25;
  if (words(entry.line).some((word) => word.startsWith(term))) return 15;
  // A typo or a short form inside one word, such as "asnc" for "Async".
  if (
    term.length >= 3 &&
    words(name).some((word) => word[0] === term[0] && inOrder(word, term))
  )
    return 8;
  return 0;
}

/**
 * The components that fit the search, best first. Every word must fit, so
 * "auto field" finds only the Autosave field. Equal scores keep the catalog
 * order. With no search, everything comes back in catalog order.
 */
export function search(entries: Entry[], query: string): Entry[] {
  const terms = termsOf(query);
  if (terms.length === 0) return entries;
  return entries
    .map((entry, index) => {
      const scores = terms.map((term) => scoreTerm(entry, term));
      const total = scores.every(Boolean)
        ? scores.reduce((sum, score) => sum + score, 0)
        : 0;
      return { entry, index, total };
    })
    .filter((hit) => hit.total > 0)
    .sort((a, b) => b.total - a.total || a.index - b.index)
    .map((hit) => hit.entry);
}

/** Cuts a name in pieces, so the parts that were searched for can be marked. */
export function highlight(text: string, terms: string[]) {
  const lower = text.toLowerCase();
  const marked = new Array<boolean>(text.length).fill(false);
  for (const term of terms) {
    for (
      let at = lower.indexOf(term);
      at !== -1;
      at = lower.indexOf(term, at + 1)
    ) {
      marked.fill(true, at, at + term.length);
    }
  }
  const parts: { text: string; match: boolean }[] = [];
  for (let i = 0; i < text.length; i += 1) {
    const last = parts[parts.length - 1];
    if (last && last.match === marked[i]) last.text += text[i];
    else parts.push({ text: text[i] as string, match: marked[i] as boolean });
  }
  return parts;
}
