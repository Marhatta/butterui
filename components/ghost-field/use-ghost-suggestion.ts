import {
  type KeyboardEvent,
  type RefObject,
  type SyntheticEvent,
  useState,
} from "react";
import { insertAtEnd } from "./ghost-insert";
import { ghostActionFor } from "./ghost-keys";
import { firstWord } from "./ghost-word";
import { useGhostOffer } from "./use-ghost-offer";

type Options = {
  /** The field's text, when your app controls it. */
  value?: string;
  suggestion?: string;
  /** A read-only or disabled field offers nothing. */
  isLocked?: boolean;
  onAccept?: (accepted: string) => void;
  onDismiss?: (suggestion: string) => void;
};

/** Decides when the suggestion shows, and handles its keys while it does. */
export function useGhostSuggestion(
  fieldRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
  { value, suggestion, isLocked, onAccept, onDismiss }: Options,
) {
  // The field has focus, the caret is at the end, and there is room to add words.
  const [canSuggest, setCanSuggest] = useState(false);
  // The text of a field that your app doesn't control.
  const [uncontrolledText, setUncontrolledText] = useState<string>();
  const { remainingText, spokenSuggestion, dismiss } = useGhostOffer(
    value ?? uncontrolledText,
    // Plain JavaScript and JSON often send null for "none".
    suggestion ?? undefined,
  );
  // What was just added, so screen readers can say it. The browser stays quiet
  // when words land in a field that nobody typed.
  const [justAdded, setJustAdded] = useState("");
  const shownSuggestion = canSuggest && !isLocked ? remainingText : "";

  function checkField(event: SyntheticEvent) {
    // From the event, because `autoFocus` runs before the ref is set. Something
    // else can send events too, such as a help button inside the label.
    const field = event.target;
    if (
      !(field instanceof HTMLInputElement) &&
      !(field instanceof HTMLTextAreaElement)
    )
      return;

    // Email and number fields don't tell where the caret is, so it is null
    // there. They offer nothing, because the words could land anywhere.
    const isCaretAtEnd = field.selectionStart === field.value.length;
    // `maxLength` is -1 when not set.
    const hasRoom = field.maxLength < 0 || field.value.length < field.maxLength;
    // The ghost text is laid over a copy of the field's text. A password must
    // never be copied to where scripts and recording tools can read it.
    setCanSuggest(isCaretAtEnd && hasRoom && field.type !== "password");
    setUncontrolledText(field.value);
  }

  function acceptWords(words: string) {
    if (!fieldRef.current) return;
    const addedText = insertAtEnd(fieldRef.current, words);
    setJustAdded(addedText ? addedText.trim() : "");
    if (addedText) onAccept?.(addedText);
  }

  function acceptAll() {
    try {
      acceptWords(shownSuggestion);
    } finally {
      // Always gone after one press, also when your `onAccept` fails, so Tab can
      // never trap people here.
      dismiss();
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    const field = fieldRef.current;
    setJustAdded("");
    if (!shownSuggestion || !field || event.target !== field) return;
    const action = ghostActionFor(event, field);
    if (!action) return;

    event.preventDefault();
    if (action === "accept-word") acceptWords(firstWord(shownSuggestion));
    if (action === "accept-all") acceptAll();
    if (action === "dismiss") {
      // Keeps Escape from also closing a dialog around the field.
      event.stopPropagation();
      dismiss();
      if (suggestion) onDismiss?.(suggestion);
    }
  }

  return {
    shownSuggestion,
    spokenSuggestion,
    justAdded,
    acceptAll,
    // For the element around the field, so the field's own handlers run first.
    handlers: {
      onChange: checkField,
      onSelect: checkField,
      onFocus: checkField,
      onBlur: () => setCanSuggest(false),
      onKeyDown: handleKeyDown,
    },
  };
}
