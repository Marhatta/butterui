/** Whether people have selected text inside the element, for example to copy it. */
export function hasSelectedText(element: HTMLElement) {
  const selection = document.getSelection();
  // Collapsed means there's only a cursor, with nothing selected.
  if (!selection || selection.isCollapsed) return false;
  return element.contains(selection.anchorNode);
}

/** Clears the selection if it's inside the element. */
export function clearSelectedText(element: HTMLElement) {
  if (hasSelectedText(element)) document.getSelection()?.removeAllRanges();
}
