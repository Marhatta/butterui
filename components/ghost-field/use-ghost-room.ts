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
  copyRef: RefObject<HTMLElement | null>,
) {
  useLayoutEffect(() => {
    const field = fieldRef.current;
    const words = wordsRef.current;
    const copy = copyRef.current;
    if (!(field instanceof HTMLTextAreaElement) || !words || !copy) return;

    function clear() {
      field?.style.removeProperty("padding-bottom");
      field?.style.removeProperty("max-height");
    }

    clear();
    const style = getComputedStyle(field);
    const top = Number.parseFloat(style.paddingTop);
    const bottom = Number.parseFloat(style.paddingBottom);
    const needed = top + words.offsetHeight + bottom;
    if (needed <= field.scrollHeight) return;

    // Padding at the bottom is the only way to let a textarea scroll past its
    // text. It also makes the box taller, so a box that doesn't grow with its
    // text is held at the height it has.
    const grows = style.getPropertyValue("field-sizing") === "content";
    // Even then, padding bigger than the box would stretch it.
    const most = grows ? Number.POSITIVE_INFINITY : field.clientHeight - top;
    if (!grows) field.style.maxHeight = `${field.offsetHeight}px`;

    // The field may have empty space below its text, which hides how much padding
    // is needed. So this adds too much, measures, and takes the extra away.
    const plenty = bottom + words.offsetHeight;
    field.style.paddingBottom = `${plenty}px`;
    const extra = field.scrollHeight - needed;
    field.style.paddingBottom = `${Math.min(plenty - extra, most)}px`;

    // Shows the end of the words, but never scrolls the caret's line away.
    const lines = copy.getClientRects();
    const caretLine = lines[lines.length - 1]?.top ?? 0;
    const caretTop = top + caretLine - words.getBoundingClientRect().top;
    const end = needed - field.clientHeight;
    field.scrollTop = Math.max(field.scrollTop, Math.min(end, caretTop));

    return () => {
      if (document.activeElement === field) return clear();

      // People are leaving the field, maybe by pressing a button below it. If
      // the field shrank now, the button would move away under the pointer. So
      // this waits until the click is done.
      window.addEventListener(
        "click",
        () => document.activeElement !== field && clear(),
        { once: true },
      );
    };
  });
}
