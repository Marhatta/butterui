import {
  type KeyboardEvent,
  type RefObject,
  type SyntheticEvent,
  useState,
} from "react";
import { insertAtEnd } from "./ghost-insert";
import { firstWord } from "./ghost-word";
import { useGhostOffer } from "./use-ghost-offer";

type Options = {
  /** The field's text, when your app controls it. */
  value?: string;
  suggestion?: string;
  /** A read-only or disabled field offers nothing. */
  locked?: boolean;
  onAccept?: (accepted: string) => void;
  onDismiss?: (suggestion: string) => void;
};

/** Decides when the suggestion shows, and handles its keys while it does. */
export function useGhostSuggestion(
  fieldRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
  { value, suggestion, locked, onAccept, onDismiss }: Options,
) {
  // The field has focus, the caret is at the end, and there is room to add words.
  const [ready, setReady] = useState(false);
  // The text of a field that your app doesn't control.
  const [ownText, setOwnText] = useState<string>();
  const { rest, spoken, close } = useGhostOffer(value ?? ownText, suggestion);
  const shown = ready && !locked ? rest : "";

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
    const atEnd = field.selectionStart === field.value.length;
    // `maxLength` is -1 when not set.
    const hasRoom = field.maxLength < 0 || field.value.length < field.maxLength;
    setReady(atEnd && hasRoom);
    setOwnText(field.value);
  }

  function accept(words: string) {
    if (!fieldRef.current) return;
    const added = insertAtEnd(fieldRef.current, words);
    if (added) onAccept?.(added);
  }

  function acceptAll() {
    accept(shown);
    // Always gone after one press, so Tab can never trap people here.
    close();
  }

  function handleKeyDown(event: KeyboardEvent) {
    const field = fieldRef.current;
    if (!shown || !field || event.target !== field) return;
    // While choosing characters, in Japanese for example, keys mean other things.
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.shiftKey || event.metaKey) return;

    // The arrow that moves on in the text. The caret is at the end, so it has
    // nothing else to do there. Holding it down is for getting to the end, not
    // for accepting.
    const isRtl = getComputedStyle(field).direction === "rtl";
    const isForward =
      event.key === (isRtl ? "ArrowLeft" : "ArrowRight") && !event.repeat;

    // Option on a Mac and Ctrl elsewhere move by one word.
    const isMac = /Mac/.test(navigator.userAgent);
    if (event.altKey || event.ctrlKey) {
      if (!isForward || !(isMac ? event.altKey : event.ctrlKey)) return;
      event.preventDefault();
      accept(firstWord(shown));
    } else if (event.key === "Tab" || isForward) {
      event.preventDefault();
      acceptAll();
    } else if (event.key === "Escape") {
      // Keeps the key from also closing a native dialog around the field.
      event.preventDefault();
      event.stopPropagation();
      close();
      if (suggestion) onDismiss?.(suggestion);
    }
  }

  return {
    shown,
    spoken,
    acceptAll,
    // For the element around the field, so the field's own handlers run first.
    handlers: {
      onChange: checkField,
      onSelect: checkField,
      onFocus: checkField,
      onBlur: () => setReady(false),
      onKeyDown: handleKeyDown,
    },
  };
}
