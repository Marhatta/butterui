import {
  type PointerEvent,
  type RefObject,
  type SyntheticEvent,
  type TouchEvent,
  useRef,
} from "react";
import { pointerIn } from "./dock-magnify";

/** How far past an item's edge a finger still counts as on it, in pixels. */
const GAP = 6;

/** How far a finger can move off the dock before it lets go, in pixels. */
const AWAY = 64;

type Actions = {
  /** Grows the items near `at`, in pixels from the dock's start edge. */
  growAt: (at: number) => void;
  /** Puts every item back to its normal size. */
  rest: () => void;
};

/**
 * Lets people slide a finger along the dock. The item under the finger grows
 * and shows its name, and lifting the finger presses it. Sliding off the dock
 * first presses nothing.
 */
export function useDockTouch(
  dock: RefObject<HTMLElement | null>,
  vertical: boolean,
  { growAt, rest }: Actions,
) {
  /** Whether a finger is down. */
  const touching = useRef(false);
  /** The item under the finger. It has `data-held`, for its styles. */
  const held = useRef<HTMLElement | null>(null);

  function hold(part: HTMLElement | null) {
    if (held.current === part) return;
    held.current?.removeAttribute("data-held");
    part?.setAttribute("data-held", "");
    held.current = part;
  }

  function letGo() {
    if (!touching.current) return;
    touching.current = false;
    hold(null);
    rest();
  }

  function follow(event: PointerEvent<HTMLElement>) {
    if (!dock.current) return;
    const { x, y } = pointerIn(dock.current, event);
    const { offsetWidth: width, offsetHeight: height } = dock.current;
    const isAway =
      x < -AWAY || x > width + AWAY || y < -AWAY || y > height + AWAY;
    if (isAway) {
      hold(null);
      rest();
      return;
    }
    const at = vertical ? y : x;
    hold(itemAt(dock.current, at, vertical));
    growAt(at);
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    // A second finger, such as in a pinch, isn't followed.
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    touching.current = true;
    follow(event);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (touching.current && event.isPrimary) follow(event);
  }

  function onTouchEnd(event: TouchEvent<HTMLElement>) {
    const part = held.current;
    letGo();
    if (!part || event.defaultPrevented) return;
    // The browser only sends a click after a short tap that stays in place, so
    // the dock sends its own. Without `preventDefault` a tap would press twice.
    if (event.cancelable) event.preventDefault();
    part.querySelector<HTMLElement>("[data-dock-control]")?.click();
  }

  /** Stops the menu and the drag that phones start when a finger rests on a link. */
  function keepHold(event: SyntheticEvent) {
    if (touching.current) event.preventDefault();
  }

  return { onPointerDown, onPointerMove, onTouchEnd, letGo, keepHold };
}

/** The item at this spot, or null on a separator or the dock's edge. */
function itemAt(dock: HTMLElement, at: number, vertical: boolean) {
  const items = dock.querySelectorAll<HTMLElement>('[data-dock-part="item"]');
  for (const item of items) {
    // Like in `dock-magnify.ts`, these ignore how much an item has grown.
    const start = vertical ? item.offsetTop : item.offsetLeft;
    const size = vertical ? item.offsetHeight : item.offsetWidth;
    // An item that's hidden with CSS has no size.
    if (size > 0 && at >= start - GAP && at <= start + size + GAP) return item;
  }
  return null;
}
