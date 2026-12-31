/**
 * Adds text to the end of a field, as if the person had typed it. The field
 * must have focus, with the caret at the end. Gives back what was really
 * added, which is less when the field is full.
 */
export function insertAtEnd(
  field: HTMLInputElement | HTMLTextAreaElement,
  text: string,
) {
  const textBefore = field.value;

  // Marked as deprecated, but it is the only way to add text that Undo can take
  // back, and every browser still has it.
  const wasInserted = document.execCommand?.("insertText", false, text);
  if (!wasInserted) insertByHand(field, text);

  // Typing scrolls to the caret, but code has to do it itself. Right-to-left
  // text scrolls the other way, below zero.
  const isRtl = getComputedStyle(field).direction === "rtl";
  field.scrollLeft = isRtl ? -field.scrollWidth : field.scrollWidth;
  field.scrollTop = field.scrollHeight;

  return field.value.slice(textBefore.length);
}

/** For when a browser can't insert the text itself. Undo won't work here. */
function insertByHand(
  field: HTMLInputElement | HTMLTextAreaElement,
  text: string,
) {
  let newText = field.value + text;
  // Browsers only hold typing to `maxLength`, not code. It is -1 when not set.
  if (field.maxLength >= 0) newText = newText.slice(0, field.maxLength);

  // React ignores a plain `field.value = "…"`, because it replaces the field's
  // own `value` setter to track what it already knows. So this calls the
  // browser's original setter, then sends the event that typing sends.
  const browserField = Object.getPrototypeOf(field);
  Object.getOwnPropertyDescriptor(browserField, "value")?.set?.call(
    field,
    newText,
  );
  field.dispatchEvent(new Event("input", { bubbles: true }));
}
