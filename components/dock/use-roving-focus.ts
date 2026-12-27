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
 * column. `selector` finds the items inside `ref`.
 *
 * Only one item has `tabIndex={0}` at a time, which is why it's called a
 * "roving" tab index.
 */
export function useRovingFocus(
  ref: RefObject<HTMLElement | null>,
  selector: string,
  vertical = false,
) {
  const last = useRef<HTMLElement | null>(null);

  // Skips disabled items, and ones hidden with CSS. Tab can't reach a hidden
  // item, so if it got the one Tab stop, the whole toolbar would be skipped.
  const items = () =>
    Array.from(
      ref.current?.querySelectorAll<HTMLElement>(selector) ?? [],
    ).filter(
      (item) =>
        !item.matches(":disabled") && (item.checkVisibility?.() ?? true),
    );

  function makeTabbable(chosen: HTMLElement | undefined) {
    for (const item of items()) item.tabIndex = item === chosen ? 0 : -1;
  }

  function update() {
    const all = items();
    makeTabbable(
      last.current && all.includes(last.current) ? last.current : all[0],
    );
  }

  // After every render, so items added or removed later are covered too.
  useEffect(update);

  // CSS can hide or show an item without a render, such as at a breakpoint.
  // The toolbar's size changes when that happens, so check again then.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `update` only reads refs and `selector`, which don't change.
  useEffect(() => {
    if (!ref.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  function onFocus(event: FocusEvent<HTMLElement>) {
    if (!(event.target instanceof HTMLElement)) return;
    if (!items().includes(event.target)) return;
    last.current = event.target;
    makeTabbable(event.target);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const all = items();
    const focused = document.activeElement;
    const current = focused instanceof HTMLElement ? all.indexOf(focused) : -1;
    if (current === -1) return;

    // On a right-to-left page the first item is on the right.
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const back = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const next: Record<string, number> = {
      [forward]: current + 1,
      [back]: current - 1,
      Home: 0,
      End: all.length - 1,
    };
    const target = next[event.key];
    if (target === undefined) return;

    event.preventDefault();
    // Wraps around: after the last item comes the first, and before the first
    // comes the last. `%` (remainder) does the wrapping. Adding `all.length`
    // first keeps the number positive, because in JavaScript `-1 % 4` is -1.
    all.at((target + all.length) % all.length)?.focus();
  }

  return { onFocus, onKeyDown };
}
