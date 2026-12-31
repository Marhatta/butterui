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
  const latestOnChange = useRef(onChange);
  useLayoutEffect(() => {
    latestOnChange.current = onChange;
  });

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !content) return;

    // Rows are watched on their own, because a log that drops one line for each
    // new one never changes size.
    const rowObserver = new MutationObserver((changes) =>
      latestOnChange.current(
        changes.flatMap((change) => [...change.addedNodes]),
      ),
    );
    rowObserver.observe(content, { childList: true });

    // Test tools such as jsdom don't have ResizeObserver.
    const sizeObserver =
      "ResizeObserver" in window
        ? new ResizeObserver(() => latestOnChange.current([]))
        : undefined;
    sizeObserver?.observe(scroller);
    sizeObserver?.observe(content);

    return () => {
      rowObserver.disconnect();
      sizeObserver?.disconnect();
    };
  }, [scrollerRef, content]);
}
