import {
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useRef,
} from "react";

/**
 * Keyboard support for a toolbar, as in the WAI-ARIA toolbar pattern. Tab
 * reaches the toolbar once, on the item used last. Then the arrow keys, Home
 * and End move between the items: left and right in a row, up and down in a
 * column. `selector` finds the items inside `toolbarRef`.
 *
 * Only one item has `tabIndex={0}` at a time, which is why it's called a
 * "roving" tab index.
 */
export function useRovingFocus(
  toolbarRef: RefObject<HTMLElement | null>,
  selector: string,
  vertical = false,
) {
  const lastFocused = useRef<HTMLElement | null>(null);

  // Skips disabled items, and ones hidden with CSS. Tab can't reach a hidden
  // item, so if it got the one Tab stop, the whole toolbar would be skipped.
  const getItems = () =>
    Array.from(
      toolbarRef.current?.querySelectorAll<HTMLElement>(selector) ?? [],
    ).filter(
      (item) =>
        !item.matches(":disabled") && (item.checkVisibility?.() ?? true),
    );

  function makeTabbable(tabbableItem: HTMLElement | undefined) {
    for (const item of getItems())
      item.tabIndex = item === tabbableItem ? 0 : -1;
  }

  function updateTabStop() {
    const items = getItems();
    makeTabbable(
      lastFocused.current && items.includes(lastFocused.current)
        ? lastFocused.current
        : items[0],
    );
  }

  // After every render, so items added or removed later are covered too.
  useEffect(updateTabStop);

  // CSS can hide or show an item without a render, such as at a breakpoint.
  // The toolbar's size changes when that happens, so check again then.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `updateTabStop` only reads refs and `selector`, which don't change.
  useEffect(() => {
    if (!toolbarRef.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateTabStop);
    observer.observe(toolbarRef.current);
    return () => observer.disconnect();
  }, [toolbarRef]);

  function onFocus(event: FocusEvent<HTMLElement>) {
    if (!(event.target instanceof HTMLElement)) return;
    if (!getItems().includes(event.target)) return;
    lastFocused.current = event.target;
    makeTabbable(event.target);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const items = getItems();
    const focused = document.activeElement;
    const currentIndex =
      focused instanceof HTMLElement ? items.indexOf(focused) : -1;
    if (currentIndex === -1) return;

    // On a right-to-left page the first item is on the right.
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forwardKey = vertical
      ? "ArrowDown"
      : isRtl
        ? "ArrowLeft"
        : "ArrowRight";
    const backKey = vertical ? "ArrowUp" : isRtl ? "ArrowRight" : "ArrowLeft";
    const indexByKey: Record<string, number> = {
      [forwardKey]: currentIndex + 1,
      [backKey]: currentIndex - 1,
      Home: 0,
      End: items.length - 1,
    };
    const targetIndex = indexByKey[event.key];
    if (targetIndex === undefined) return;

    event.preventDefault();
    // Wraps around: after the last item comes the first, and before the first
    // comes the last. `%` (remainder) does the wrapping. Adding `items.length`
    // first keeps the number positive, because in JavaScript `-1 % 4` is -1.
    items.at((targetIndex + items.length) % items.length)?.focus();
  }

  return { onFocus, onKeyDown };
}
