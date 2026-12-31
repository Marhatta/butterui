import type { TourArea } from "./tour-place";
import type { TourBox } from "./tour-types";

// In pixels: the space around the target inside the lit area.
const PADDING = 6;
// The space between the card and the edge of the screen.
const EDGE_GAP = 12;
const SHEET_EDGE_GAP = 8;
/** Below this width, the card is a sheet. The same as Tailwind's `sm`. */
const SHEET_MAX_WIDTH = 640;
// When more than this is covered at the bottom, it's the on-screen keyboard.
const MIN_KEYBOARD_HEIGHT = 100;

/** The box to light up, in whole pixels so its edges stay sharp. */
export function readBox(target: Element): TourBox {
  const box = target.getBoundingClientRect();
  // The padding is on both sides, so the size grows by two of them.
  const width = Math.round(box.width) + PADDING * 2;
  const height = Math.round(box.height) + PADDING * 2;
  return {
    x: Math.round(box.x) - PADDING,
    y: Math.round(box.y) - PADDING,
    width,
    height,
    radius: readRadius(target, Math.min(width, height)),
  };
}

/** The target's own corners, a bit bigger because the lit area is bigger. */
function readRadius(target: Element, size: number) {
  const { borderTopLeftRadius } = getComputedStyle(target);
  const value = Number.parseFloat(borderTopLeftRadius) || 0;
  // A circle is often written as 50%, which means half of its size.
  const pixels = borderTopLeftRadius.includes("%")
    ? (value / 100) * size
    : value;
  // A corner can't be rounder than half the box. That's a full circle.
  return Math.min(pixels + PADDING, size / 2);
}

export type TourScreen = {
  /** The part of the screen the card may use. */
  cardArea: TourArea;
  /** What people can see of the page, above the keyboard. */
  visibleArea: { top: number; bottom: number };
  isSheet: boolean;
};

/** The room there is on the screen, and whether that makes the card a sheet. */
export function readScreen(layer: Element): TourScreen {
  const { clientWidth, clientHeight } = document.documentElement;
  const isSheet = clientWidth < SHEET_MAX_WIDTH;
  const edgeGap = isSheet ? SHEET_EDGE_GAP : EDGE_GAP;

  // The layer's padding is the space phones need for their rounded corners.
  const { paddingTop, paddingBottom } = getComputedStyle(layer);

  // The on-screen keyboard covers the page without making it smaller. Only the
  // "visual viewport" knows what's left. It also shrinks when people zoom in,
  // and then the card should not move.
  const viewport = window.visualViewport;
  const isZoomed = (viewport?.scale ?? 1) > 1.01;
  // The top and bottom edge of the part of the page that people can see.
  const top = viewport && !isZoomed ? viewport.offsetTop : 0;
  const bottom =
    viewport && !isZoomed ? viewport.offsetTop + viewport.height : clientHeight;

  // The keyboard already covers that space at the bottom.
  const hasKeyboard = clientHeight - bottom > MIN_KEYBOARD_HEIGHT;
  const safeBottom = hasKeyboard ? 0 : Number.parseFloat(paddingBottom) || 0;

  return {
    isSheet,
    visibleArea: { top, bottom },
    cardArea: {
      left: edgeGap,
      right: clientWidth - edgeGap,
      top: top + Math.max(edgeGap, Number.parseFloat(paddingTop) || 0),
      bottom: bottom - Math.max(edgeGap, safeBottom),
    },
  };
}
