import type { KeyboardEvent } from "react";

type GhostAction = "accept-all" | "accept-word" | "dismiss";

/** What a key does while a suggestion shows, or null for every other key. */
export function ghostActionFor(
  event: KeyboardEvent,
  field: HTMLElement,
): GhostAction | null {
  // While choosing characters, in Japanese for example, keys mean other things.
  if (event.defaultPrevented || event.nativeEvent.isComposing) return null;
  if (event.shiftKey || event.metaKey) return null;

  // The arrow that moves on in the text. The caret is at the end, so it has
  // nothing else to do there. Holding it down is for getting to the end, not
  // for accepting.
  const isRtl = getComputedStyle(field).direction === "rtl";
  const isForwardArrow =
    event.key === (isRtl ? "ArrowLeft" : "ArrowRight") && !event.repeat;

  if (event.altKey || event.ctrlKey) {
    // Option on a Mac and Ctrl elsewhere move by one word.
    const isMac = /Mac/.test(navigator.userAgent);
    const hasWordKey = isMac ? event.altKey : event.ctrlKey;
    return isForwardArrow && hasWordKey ? "accept-word" : null;
  }

  if (event.key === "Tab" || isForwardArrow) return "accept-all";
  return event.key === "Escape" ? "dismiss" : null;
}
