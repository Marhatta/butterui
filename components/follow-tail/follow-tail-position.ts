/** Close enough to the end, in pixels, to start following again. */
const NEAR = 24;

/**
 * Differences this small, in pixels, don't count. Browsers round scroll
 * positions, so the end is often a pixel away, mostly on a zoomed page.
 */
export const SLACK = 2;

/** How much stays in view above a row that the pill goes to, in pixels. */
const ABOVE = 48;

/**
 * The scroll position that shows this spot in the content near the top.
 *
 * `spot` counts from the start of the content. Scroll positions count from the
 * start of the scroller, which can hold something above the content, such as a
 * title. `content.offsetTop` is the height of that, so adding it goes from one
 * to the other. It's 0 when there's nothing above.
 */
export function positionOf(spot: number, content: HTMLElement) {
  return Math.max(0, content.offsetTop + spot - ABOVE);
}

/**
 * The scroll position of the end: the height of everything, minus the part
 * people see.
 */
export function endOf(scroller: HTMLElement) {
  return scroller.scrollHeight - scroller.clientHeight;
}

/** How many pixels of content are below the part people see. */
export function distanceFromEnd(scroller: HTMLElement) {
  return endOf(scroller) - scroller.scrollTop;
}

export function isAtEnd(scroller: HTMLElement) {
  return distanceFromEnd(scroller) <= SLACK;
}

export function isNearEnd(scroller: HTMLElement) {
  return distanceFromEnd(scroller) <= NEAR;
}
