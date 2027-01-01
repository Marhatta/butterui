import { type RefObject, useEffect, useRef } from "react";

// In milliseconds: lets people see the page they came for first.
const WAIT = 1000;

/**
 * Opens the panel by itself for big news, once for each piece of news. It holds
 * back when that would get in the way, and then only the dot shows.
 */
export function useAutoOpen({
  button,
  newsId,
  isOpen,
  onOpen,
}: {
  button: RefObject<HTMLElement | null>;
  /** The entry to open for. Undefined when there's no big news. */
  newsId: string | undefined;
  isOpen: boolean;
  onOpen: () => void;
}) {
  // Also when people opened it themselves, so it never opens twice.
  const openedFor = useRef<string | undefined>(undefined);
  const latestOnOpen = useRef(onOpen);

  useEffect(() => {
    latestOnOpen.current = onOpen;
  });

  useEffect(() => {
    if (isOpen) openedFor.current = newsId;
    if (!newsId || newsId === openedFor.current) return;

    const timer = setTimeout(() => {
      openedFor.current = newsId;
      if (!isBadMoment(button.current)) latestOnOpen.current();
    }, WAIT);
    return () => clearTimeout(timer);
  }, [button, newsId, isOpen]);
}

function isBadMoment(button: HTMLElement | null) {
  // The button is hidden, such as on a small screen, so there's nothing to open from.
  const isHidden = !button?.getClientRects().length;
  // The panel takes the keyboard, and people would lose what they type.
  const isTyping = document.activeElement?.matches(
    "input, textarea, select, iframe, [contenteditable]:not([contenteditable='false'])",
  );
  const hasOtherDialog = document.querySelector(
    "dialog[open], [aria-modal='true']",
  );
  return isHidden || isTyping || hasOtherDialog !== null;
}
