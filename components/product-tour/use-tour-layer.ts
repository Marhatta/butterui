import { useAnimationFrame } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { isVisible } from "./tour-target";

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

const DIALOG = 'dialog, [role="dialog"], [role="alertdialog"]';

/**
 * The dialog or menu the tour has to be in, if there is one. An open dialog
 * turns off everything outside it, so people couldn't reach the card there.
 */
function dialogAround(target: Element | null | undefined, anchor: Element) {
  const container = target?.closest(`${DIALOG}, [role="menu"], [popover]`);
  // It may have closed since, and taken the target along.
  if (container?.isConnected)
    return container.contains(anchor) ? null : container;

  // No target, or one on the page. Browsers know which <dialog> is on top. Other
  // dialogs, such as the ones in shadcn/ui, hide the page from screen readers.
  const isHidden = anchor.closest('[aria-hidden="true"], [inert]');
  const openDialogs = document.querySelectorAll(
    isHidden ? DIALOG : "dialog:modal",
  );
  const topDialog = Array.from(openDialogs).findLast(
    (dialog) => !dialog.closest("[data-tour-layer]") && isVisible(dialog),
  );
  return topDialog && !topDialog.contains(anchor) ? topDialog : null;
}

/**
 * Makes the box that the tour is drawn in, above everything else on the page.
 *
 * It's a popover, because the browser puts those on top, whatever `z-index` or
 * `overflow` your page has. Safari 16 has no popovers. There it's a normal
 * fixed box with a high `z-index`.
 */
export function useTourLayer(target: Element | null | undefined) {
  const anchor = useRef<HTMLSpanElement>(null);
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

  function attach() {
    if (!layer || !anchor.current) return;
    const parent = dialogAround(target, anchor.current) ?? anchor.current;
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

  useLayoutEffect(attach, [layer, target]);
  // The dialog or menu it was in closed, and took the tour along.
  useAnimationFrame(() => {
    if (layer && !layer.isConnected) attach();
  });

  return { anchor, layer };
}
