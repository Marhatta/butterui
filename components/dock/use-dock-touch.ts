import {
  type PointerEvent,
  type RefObject,
  type SyntheticEvent,
  type TouchEvent,
  useRef,
} from "react";
import { pointerPositionIn } from "./dock-magnify";

/** How far past an item's edge a finger still counts as on it, in pixels. */
const ITEM_MARGIN = 6;

/** How far a finger can move off the dock before it lets go, in pixels. */
const MAX_DISTANCE_OFF_DOCK = 64;

type Actions = {
  /** Grows the items near `position`, in pixels from the dock's start edge. */
  growAt: (position: number) => void;
  /** Puts every item back to its normal size. */
  resetSizes: () => void;
};

/**
 * Lets people slide a finger along the dock. The item under the finger grows
 * and shows its name, and lifting the finger presses it. Sliding off the dock
 * first presses nothing.
 */
export function useDockTouch(
  dock: RefObject<HTMLElement | null>,
  vertical: boolean,
  { growAt, resetSizes }: Actions,
) {
  /** Whether a finger is down. */
  const isTouching = useRef(false);
  /** The item under the finger. It has `data-held`, for its styles. */
  const heldItem = useRef<HTMLElement | null>(null);

  function holdItem(item: HTMLElement | null) {
    if (heldItem.current === item) return;
    heldItem.current?.removeAttribute("data-held");
    item?.setAttribute("data-held", "");
    heldItem.current = item;
  }

  function endTouch() {
    if (!isTouching.current) return;
    isTouching.current = false;
    holdItem(null);
    resetSizes();
  }

  function followFinger(event: PointerEvent<HTMLElement>) {
    if (!dock.current) return;
    const { x, y } = pointerPositionIn(dock.current, event);
    const { offsetWidth: width, offsetHeight: height } = dock.current;
    const isOffDock =
      x < -MAX_DISTANCE_OFF_DOCK ||
      x > width + MAX_DISTANCE_OFF_DOCK ||
      y < -MAX_DISTANCE_OFF_DOCK ||
      y > height + MAX_DISTANCE_OFF_DOCK;
    if (isOffDock) {
      holdItem(null);
      resetSizes();
      return;
    }
    const position = vertical ? y : x;
    holdItem(itemAt(dock.current, position, vertical));
    growAt(position);
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    // A second finger, such as in a pinch, isn't followed.
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    isTouching.current = true;
    followFinger(event);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (isTouching.current && event.isPrimary) followFinger(event);
  }

  function onTouchEnd(event: TouchEvent<HTMLElement>) {
    const item = heldItem.current;
    endTouch();
    if (!item || event.defaultPrevented) return;
    // The browser only sends a click after a short tap that stays in place, so
    // the dock sends its own. Without `preventDefault` a tap would press twice.
    if (event.cancelable) event.preventDefault();
    item.querySelector<HTMLElement>("[data-dock-control]")?.click();
  }

  /** Stops the menu and the drag that phones start when a finger rests on a link. */
  function preventMenuAndDrag(event: SyntheticEvent) {
    if (isTouching.current) event.preventDefault();
  }

  return {
    onPointerDown,
    onPointerMove,
    onTouchEnd,
    endTouch,
    preventMenuAndDrag,
  };
}

/** The item at this spot, or null on a separator or the dock's edge. */
function itemAt(dock: HTMLElement, position: number, vertical: boolean) {
  const items = dock.querySelectorAll<HTMLElement>('[data-dock-part="item"]');
  for (const item of items) {
    // Like in `dock-magnify.ts`, these ignore how much an item has grown.
    const start = vertical ? item.offsetTop : item.offsetLeft;
    const size = vertical ? item.offsetHeight : item.offsetWidth;
    // An item that's hidden with CSS has no size.
    if (
      size > 0 &&
      position >= start - ITEM_MARGIN &&
      position <= start + size + ITEM_MARGIN
    )
      return item;
  }
  return null;
}
