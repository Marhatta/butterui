import { type RefObject, useLayoutEffect, useRef } from "react";

/**
 * Calls `onChange` when rows are added or removed, or when anything changes
 * size: text that grows, an image that loads, or the scroller itself, such as
 * when a phone's keyboard opens. It runs before the browser paints.
 */
export function useContentChanges(
  scrollerRef: RefObject<HTMLElement | null>,
  content: HTMLElement | null,
  onChange: (addedRows: Node[]) => void,
) {
  // Always calls the newest `onChange` without watching everything again.
  const latest = useRef(onChange);
  useLayoutEffect(() => {
    latest.current = onChange;
  });

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !content) return;

    // Rows are watched on their own, because a log that drops one line for each
    // new one never changes size.
    const rows = new MutationObserver((changes) =>
      latest.current(changes.flatMap((change) => [...change.addedNodes])),
    );
    rows.observe(content, { childList: true });

    // Test tools such as jsdom don't have ResizeObserver.
    const size =
      "ResizeObserver" in window
        ? new ResizeObserver(() => latest.current([]))
        : undefined;
    size?.observe(scroller);
    size?.observe(content);

    return () => {
      rows.disconnect();
      size?.disconnect();
    };
  }, [scrollerRef, content]);
}
