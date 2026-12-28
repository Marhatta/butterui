// Scripts that don't put spaces between words.
const NO_SPACES =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;

/** The first word of the text, with the space before it and any comma after it. */
export function firstWord(text: string) {
  const word = text.match(/^\s*\S+/)?.[0] ?? text;
  if (!NO_SPACES.test(word) || !("Segmenter" in Intl)) return word;

  // The browser knows where words end in these languages.
  let first = "";
  const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
  for (const { segment, isWordLike } of segmenter.segment(word)) {
    first += segment;
    if (isWordLike) break;
  }
  return first;
}
