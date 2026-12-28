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
  const holding = useRef(false);

  // Always calls the newest handlers without adding every listener again.
  const latest = useRef(handlers);
  useLayoutEffect(() => {
    latest.current = handlers;
  });

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const listeners = new AbortController();
    const options = { passive: true, signal: listeners.signal };

    function hold() {
      holding.current = true;
      latest.current.onHold();
    }

    function release() {
      if (!holding.current) return;
      holding.current = false;
      latest.current.onRelease();
    }

    scroller.addEventListener(
      "scroll",
      () => latest.current.onScroll(),
      options,
    );

    // The wheel and keys are watched too, because the first scroll event comes
    // a moment after them. A glide in that moment would cancel the scroll.
    scroller.addEventListener(
      "wheel",
      (event) => {
        // With Ctrl, the wheel zooms the page.
        if (event.deltaY >= 0 || event.ctrlKey) return;
        latest.current.onScrollUp();
      },
      options,
    );
    scroller.addEventListener(
      "keydown",
      (event) => {
        if (event.target !== scroller || event.defaultPrevented) return;
        const up =
          ["ArrowUp", "PageUp", "Home"].includes(event.key) ||
          (event.key === " " && event.shiftKey);
        if (up) latest.current.onScrollUp();
      },
      options,
    );

    scroller.addEventListener(
      "mousedown",
      (event) => {
        // Chrome doesn't say when people let go of a scrollbar, so holding one
        // doesn't count. The scroll event covers it.
        const box = scroller.getBoundingClientRect();
        const x = event.clientX - box.left - scroller.clientLeft;
        const onScrollbar = x < 0 || x >= scroller.clientWidth;
        if (event.button === 0 && !onScrollbar) hold();
      },
      options,
    );
    window.addEventListener("mouseup", release, options);
    // Dragging a link or an image ends without `mouseup`.
    window.addEventListener("dragend", release, options);
    // A release outside the window can go missing. The next move shows it.
    window.addEventListener(
      "mousemove",
      (event) => event.buttons === 0 && release(),
      options,
    );

    scroller.addEventListener(
      "touchstart",
      (event) => {
        hold();
        // Listens on the touched element itself. If its row is removed during
        // the touch, the end of the touch is only sent there.
        const once = { ...options, once: true };
        event.target?.addEventListener("touchend", release, once);
        event.target?.addEventListener("touchcancel", release, once);
      },
      options,
    );

    return () => {
      listeners.abort();
      holding.current = false;
    };
  }, [scrollerRef]);

  return holding;
}
