import { useAnimationFrame } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { findOpenDialog } from "./tour-dialog";

// Menus and dialogs close when they hear one of these from outside. The card is
// outside, so without this, pressing Next would close the menu it's about.
const OUTSIDE_EVENTS = [
  "pointerdown",
  "mousedown",
  "touchstart",
  "click",
  "focusin",
];

// The first part takes away the browser's own look for a popover. `overflow-clip`
// and not `hidden`, because a hidden box can still be scrolled: the browser does
// it to show a focused button, and the card would end up in the wrong place.
const LAYER_STYLES =
  "m-0 h-auto w-auto border-0 bg-transparent p-0 text-inherit " +
  "pointer-events-none fixed inset-0 z-9999 max-h-none max-w-none overflow-clip " +
  "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]";

/**
 * Makes the empty box that the tour is drawn in, and keeps it in the right place:
 *
 * 1. Make the box, once.
 * 2. On every step, move it into the open dialog, or else to its `home`. That's
 *    where your app has `<ProductTour>`.
 * 3. Show it on top of everything.
 * 4. When the dialog closes and takes the box along, do 2 and 3 again.
 *
 * It's a popover, because the browser puts those on top, whatever `z-index` or
 * `overflow` your page has. Safari 16 has no popovers. There it's a normal
 * fixed box with a high `z-index`.
 */
export function useTourLayer(target: Element | null | undefined) {
  const home = useRef<HTMLSpanElement>(null);
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    const element = document.createElement("div");
    element.className = LAYER_STYLES;
    element.dataset.tourLayer = "";
    const stop = (event: Event) => event.stopPropagation();
    for (const type of OUTSIDE_EVENTS) element.addEventListener(type, stop);
    setLayer(element);
    return () => element.remove();
  }, []);

  function placeLayer() {
    if (!layer || !home.current) return;
    const parent = findOpenDialog(target, home.current) ?? home.current;
    const active = document.activeElement as HTMLElement;
    if (layer.parentElement !== parent) parent.append(layer);
    if ("showPopover" in layer) {
      layer.popover = "manual";
      // Only works on something that is on the page.
      if (layer.isConnected && !layer.matches(":popover-open"))
        layer.showPopover();
    }
    // Focus is lost when an element moves to another place on the page.
    if (layer.contains(active)) active.focus({ preventScroll: true });
  }

  useLayoutEffect(placeLayer, [layer, target]);
  // The dialog or menu it was in closed, and took the tour along.
  useAnimationFrame(() => {
    if (layer && !layer.isConnected) placeLayer();
  });

  return { home, layer };
}
