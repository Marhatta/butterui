/** Whether the pill counts this row. Rows with `data-skip-count` are left out. */
export function isCounted(row: Node): row is HTMLElement {
  if (!(row instanceof HTMLElement)) return false;
  // React writes `data-skip-count={false}` as the word "false".
  const { skipCount } = row.dataset;
  return skipCount === undefined || skipCount === "false";
}

/** What an important row is, from `data-important="error"`, or "" for others. */
export function importantLabelOf(row: HTMLElement) {
  return row.dataset.important ?? "";
}

/** The last row that counts, such as the newest message and not "typing…". */
export function newestRow(content: HTMLElement) {
  let row = content.lastElementChild;
  while (row && !isCounted(row)) row = row.previousElementSibling;
  return row instanceof HTMLElement ? row : null;
}

/** The lowest row that people can see at least half of. */
export function lastRowInView(
  rows: { element: HTMLElement; top: number }[],
  scroller: HTMLElement,
  content: HTMLElement | null,
) {
  // The bottom edge of what people see. Rows count from the start of the
  // content, so what sits above the content is taken off.
  const visibleBottom =
    scroller.scrollTop + scroller.clientHeight - (content?.offsetTop ?? 0);
  // A row is seen when its middle is above that edge.
  const seenRows = rows.filter(
    ({ element, top }) => top + element.offsetHeight / 2 <= visibleBottom,
  );
  return seenRows[seenRows.length - 1]?.element ?? null;
}
