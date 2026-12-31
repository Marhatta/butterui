import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";

type Handlers = {
  /** The position changed, whoever changed it. */
  onScroll: () => void;
  /** People started to scroll up with the wheel or a key. */
  onScrollUp: () => void;
  /** People pressed the mouse button or put a finger on it. */
  onHold: () => void;
  /** People let go of the mouse button or lifted their finger. */
  onRelease: () => void;
};

/**
 * Tells what people are doing with the scroller. Returns a ref that is true
 * while they hold it with the mouse or a finger.
 */
export function useScrollIntent(
  scrollerRef: RefObject<HTMLElement | null>,
  handlers: Handlers,
) {
  const isHolding = useRef(false);

  // Always calls the newest handlers without adding every listener again.
  const latestHandlers = useRef(handlers);
  useLayoutEffect(() => {
    latestHandlers.current = handlers;
  });

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const listeners = new AbortController();
    const options = { passive: true, signal: listeners.signal };

    function startHold() {
      isHolding.current = true;
      latestHandlers.current.onHold();
    }

    function endHold() {
      if (!isHolding.current) return;
      isHolding.current = false;
      latestHandlers.current.onRelease();
    }

    const onScroll = () => latestHandlers.current.onScroll();
    scroller.addEventListener("scroll", onScroll, options);

    // The wheel and keys are watched too, because the first scroll event comes
    // a moment after them. A glide in that moment would cancel the scroll.
    const onWheel = (event: WheelEvent) => {
      // With Ctrl, the wheel zooms the page.
      const isUp = event.deltaY < 0 && !event.ctrlKey;
      if (isUp) latestHandlers.current.onScrollUp();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target !== scroller || event.defaultPrevented) return;
      if (isScrollUpKey(event)) latestHandlers.current.onScrollUp();
    };
    scroller.addEventListener("wheel", onWheel, options);
    scroller.addEventListener("keydown", onKeyDown, options);

    const onMouseDown = (event: MouseEvent) => {
      // Chrome doesn't say when people let go of a scrollbar, so holding one
      // doesn't count. The scroll event covers it.
      if (event.button === 0 && !isOnScrollbar(event, scroller)) startHold();
    };
    const onMouseMove = (event: MouseEvent) => {
      // A release outside the window can go missing. The next move shows it.
      if (event.buttons === 0) endHold();
    };
    scroller.addEventListener("mousedown", onMouseDown, options);
    window.addEventListener("mousemove", onMouseMove, options);
    window.addEventListener("mouseup", endHold, options);
    // Dragging a link or an image ends without `mouseup`.
    window.addEventListener("dragend", endHold, options);

    const onTouchStart = (event: TouchEvent) => {
      startHold();
      // Listens on the touched element itself. If its row is removed during the
      // touch, the end of the touch is only sent there.
      const onceOptions = { ...options, once: true };
      event.target?.addEventListener("touchend", endHold, onceOptions);
      event.target?.addEventListener("touchcancel", endHold, onceOptions);
    };
    scroller.addEventListener("touchstart", onTouchStart, options);

    return () => {
      listeners.abort();
      isHolding.current = false;
    };
  }, [scrollerRef]);

  return isHolding;
}

function isScrollUpKey({ key, shiftKey }: KeyboardEvent) {
  return (
    ["ArrowUp", "PageUp", "Home"].includes(key) || (key === " " && shiftKey)
  );
}

function isOnScrollbar(event: MouseEvent, scroller: HTMLElement) {
  const { left } = scroller.getBoundingClientRect();
  const x = event.clientX - left - scroller.clientLeft;
  return x < 0 || x >= scroller.clientWidth;
}
