// Scripts that don't put spaces between words.
const SCRIPTS_WITHOUT_SPACES =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;

/** The first word of the text, with the space before it and any comma after it. */
export function firstWord(text: string) {
  const textBeforeSpace = text.match(/^\s*\S+/)?.[0] ?? text;
  if (!SCRIPTS_WITHOUT_SPACES.test(textBeforeSpace) || !("Segmenter" in Intl))
    return textBeforeSpace;

  // The browser knows where words end in these languages.
  let word = "";
  const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
  for (const { segment, isWordLike } of segmenter.segment(textBeforeSpace)) {
    word += segment;
    if (isWordLike) break;
  }
  return word;
}
