import { useState } from "react";

/**
 * Works out which part of a suggestion is still left to offer.
 *
 * The suggestion is the whole text. While the field holds its start, the rest
 * is on offer, so typing the suggested letters uses them up. Any other text
 * hides it, and deleting a typo brings it back.
 */
export function useGhostOffer(text = "", suggestion = "") {
  const [offer, setOffer] = useState(() => newOffer(text, suggestion));

  // A new suggestion starts over. React allows setting state here, and renders
  // again before anything shows.
  if (offer.suggestion !== suggestion) setOffer(newOffer(text, suggestion));

  const fits = simplify(suggestion.slice(0, text.length)) === simplify(text);

  return {
    rest: fits && !offer.closed ? suggestion.slice(text.length) : "",
    /** What screen readers hear. It stays the same while people type along. */
    spoken: offer.spoken,
    close: () => setOffer({ ...offer, closed: true }),
  };
}

/**
 * Capital letters and the shape of quotes don't matter. Phone keyboards often
 * type a curly quote, so a suggestion with a straight one still fits.
 */
function simplify(text: string) {
  return text.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
}

function newOffer(text: string, suggestion: string) {
  // Leaves out the text people already wrote, but keeps the word they are in
  // the middle of, so it never starts with half a word.
  const written = suggestion.slice(0, text.length);
  const wordStart = written.search(/\S*$/);

  return {
    suggestion,
    spoken: suggestion.slice(wordStart).trim(),
    closed: false,
  };
}
