import { type RefObject, useLayoutEffect } from "react";

/**
 * Makes room in a textarea for a suggestion that would be cut off.
 *
 * The textarea acts as if the words were already typed: one that grows with its
 * text grows, and any other scrolls. So nothing moves when people accept.
 */
export function useGhostRoom(
  fieldRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
  wordsRef: RefObject<HTMLElement | null>,
  typedCopyRef: RefObject<HTMLElement | null>,
) {
  useLayoutEffect(() => {
    const field = fieldRef.current;
    const words = wordsRef.current;
    const typedCopy = typedCopyRef.current;
    if (!(field instanceof HTMLTextAreaElement) || !words || !typedCopy) return;

    removeRoom(field);
    const style = getComputedStyle(field);
    const paddingTop = Number.parseFloat(style.paddingTop);
    const paddingBottom = Number.parseFloat(style.paddingBottom);
    // How tall the text would be with the suggestion typed in. If the field can
    // already show or scroll that much, there's nothing to do.
    const neededHeight = paddingTop + words.offsetHeight + paddingBottom;
    if (neededHeight <= field.scrollHeight) return;

    addRoom(field, neededHeight, words.offsetHeight);

    // Shows the end of the words, but never scrolls the caret's line away.
    const typedLines = typedCopy.getClientRects();
    // The caret is on the last line that people typed. Its distance from the top
    // of the words is how far the field can scroll before that line goes away.
    const caretLineTop = typedLines[typedLines.length - 1]?.top ?? 0;
    const caretScrollTop =
      paddingTop + caretLineTop - words.getBoundingClientRect().top;
    const endScrollTop = neededHeight - field.clientHeight;
    field.scrollTop = Math.max(
      field.scrollTop,
      Math.min(endScrollTop, caretScrollTop),
    );

    return () => {
      if (document.activeElement === field) return removeRoom(field);

      // People are leaving the field, maybe by pressing a button below it. If
      // the field shrank now, the button would move away under the pointer. So
      // this waits until the click is done.
      window.addEventListener(
        "click",
        () => document.activeElement !== field && removeRoom(field),
        { once: true },
      );
    };
  });
}

function removeRoom(field: HTMLTextAreaElement) {
  field.style.removeProperty("padding-bottom");
  field.style.removeProperty("max-height");
}

/**
 * Padding at the bottom is the only way to let a textarea scroll past its text.
 * It also makes the box taller, so a box that doesn't grow with its text is held
 * at the height it has.
 */
function addRoom(
  field: HTMLTextAreaElement,
  neededHeight: number,
  wordsHeight: number,
) {
  const style = getComputedStyle(field);
  const paddingTop = Number.parseFloat(style.paddingTop);
  const paddingBottom = Number.parseFloat(style.paddingBottom);
  const growsWithText = style.getPropertyValue("field-sizing") === "content";
  // Even when held, padding bigger than the box would stretch it.
  const maxPadding = growsWithText
    ? Number.POSITIVE_INFINITY
    : field.clientHeight - paddingTop;
  if (!growsWithText) field.style.maxHeight = `${field.offsetHeight}px`;

  // The field may have empty space below its text, which hides how much padding
  // is needed. So this adds too much, measures, and takes the extra away.
  const roomyPadding = paddingBottom + wordsHeight;
  field.style.paddingBottom = `${roomyPadding}px`;
  const extraPadding = field.scrollHeight - neededHeight;
  field.style.paddingBottom = `${Math.min(roomyPadding - extraPadding, maxPadding)}px`;
}
