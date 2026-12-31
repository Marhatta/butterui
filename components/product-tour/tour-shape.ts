import type { TourBox } from "./tour-types";

/** An SVG path around everything, much bigger than any screen. */
export const WHOLE_SCREEN = "M-9999-9999H99999V99999H-9999Z";

/**
 * An SVG path around a box with round corners. Put it after `WHOLE_SCREEN`, with
 * the fill rule "evenodd", and it becomes a hole.
 */
export function boxPath({ x, y, width, height, radius }: TourBox) {
  // A spring can go a little past its end, but a box can't be smaller than 0.
  const w = Math.max(0, width);
  const h = Math.max(0, height);
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  // How to read an SVG path: `M` moves the pen to a place, `h` draws a line to
  // the side, `v` a line up or down, `a` a round corner, and `Z` closes the shape.
  // Below zero, a line goes left or up.
  //
  // It starts after the top left corner and goes around: the top, the right side,
  // the bottom, the left side. Each line is two corners shorter than its side.
  return (
    `M${x + r} ${y}` +
    `h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}` +
    `v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}` +
    `h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}` +
    `v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`
  );
}
