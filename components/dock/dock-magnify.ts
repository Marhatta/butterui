/*
 * The maths behind the dock. No React here, so it is easy to read and test.
 *
 * Each icon grows with `transform: scale`, which never changes the page
 * layout. Scaling doesn't push the neighbours aside, so this file works out
 * how far each part should slide (`transform: translate`) to make room.
 *
 * Why not just animate `width` and `height`? That would be simpler: flexbox
 * would push the neighbours and grow the background for us, and most of this
 * file would go away. We chose not to, because:
 * - Changing width makes the browser redo the page layout on every mouse
 *   move. Transforms skip that, so the dock stays smooth on slow devices.
 * - With width, the dock grows from its middle, so the icon under the mouse
 *   drifts away from it. Here it stays put, like the macOS dock.
 * - ButterUI components never animate layout, for the same reason.
 *
 * The same maths runs along either axis: left to right for a dock at the top
 * or bottom of the screen, top to bottom for one at the left or right.
 */

/** Where every part of the dock should be, for one mouse position. */
export type DockPositions = {
  /** The items and separators, from start to end. */
  parts: HTMLElement[];
  /** How much each part grows. 1 is normal size. */
  scales: number[];
  /** How far each part slides along the dock, in pixels. */
  shifts: number[];
  /** How far the background's start edge slides, in pixels. Negative is towards the start. */
  backgroundStartShift: number;
  /** How many pixels longer the dock gets, with all growth added up. */
  extraLength: number;
  /** The dock's new length compared to its normal length. 1 is normal, 1.2 is 20% longer. */
  lengthRatio: number;
};

/** Nothing grows and nothing moves. */
export const AT_REST: DockPositions = {
  parts: [],
  scales: [],
  shifts: [],
  backgroundStartShift: 0,
  extraLength: 0,
  lengthRatio: 1,
};

/**
 * Where the pointer is, in pixels from the dock's top left corner.
 *
 * `clientX` counts from the window's edge, so we subtract where the dock
 * starts. The icons are measured at their normal size, so if the app scales the
 * dock down, such as in a small preview, we undo that too.
 */
export function pointerPositionIn(
  dock: HTMLElement,
  pointer: { clientX: number; clientY: number },
) {
  const dockBox = dock.getBoundingClientRect();
  const scale = dockBox.width / dock.offsetWidth || 1;
  return {
    x: (pointer.clientX - dockBox.left) / scale,
    y: (pointer.clientY - dockBox.top) / scale,
  };
}

/**
 * Works out how big each icon is and how far it slides, for one mouse spot.
 *
 * `mousePosition` is where the mouse is, in pixels from the dock's left edge
 * (top edge in a column). `magnify` is the size of the icon under the mouse
 * (1.3 is 30% bigger). `reach` is how far from the mouse, in pixels, icons
 * still grow.
 */
export function dockPositions(
  dock: HTMLElement,
  mousePosition: number,
  magnify: number,
  reach: number,
  vertical = false,
): DockPositions {
  // Positions are measured from the dock's edge (the dock is `relative`).
  // They ignore transforms, so a grown icon still measures at its normal size.
  // That way growing never feeds back into the maths.
  const startOf = (element: HTMLElement) =>
    vertical ? element.offsetTop : element.offsetLeft;
  const sizeOf = (element: HTMLElement) =>
    vertical ? element.offsetHeight : element.offsetWidth;

  // A hidden part, such as one with `display: none` on small screens, has no
  // size. It's left out, so it can't break the maths for the others.
  const parts = Array.from(
    dock.querySelectorAll<HTMLElement>("[data-dock-part]"),
  )
    .filter((part) => sizeOf(part) > 0)
    .sort((a, b) => startOf(a) - startOf(b));

  // How many pixels each part grows. Separators never grow.
  const extraSizes = parts.map((part) => {
    if (part.dataset.dockPart !== "item") return 0;
    const center = startOf(part) + sizeOf(part) / 2;
    return (
      (magnify - 1) * sizeOf(part) * closeness(mousePosition - center, reach)
    );
  });

  // Bigger icons on the left push the icon under the mouse to the right,
  // away from the mouse. To fix that, we add up how much the icons on the
  // left of the mouse grew, and slide the whole row left by that much.
  // (In a column, "left" means "above".)
  //
  // The icon under the mouse is partly on the left of it. If the mouse is on
  // its middle, half its growth counts.
  let growthLeftOfMouse = 0;
  parts.forEach((part, index) => {
    // How much of this icon is on the left of the mouse: 0 (none) to 1 (all).
    const amountLeftOfMouse = clamp(
      (mousePosition - startOf(part)) / sizeOf(part),
    );
    growthLeftOfMouse += (extraSizes[index] ?? 0) * amountLeftOfMouse;
  });

  // How far each part slides, going from the first part to the last.
  let grownSoFar = 0;
  const shifts = extraSizes.map((extraSize) => {
    const shift =
      // Slide right by how much the parts on its left grew.
      grownSoFar +
      // It grows from its middle, so its left side spreads out by half its
      // growth. Slide right by that half, so it doesn't cover its neighbour.
      extraSize / 2 -
      // Slide the whole row left, so the icon under the mouse stays under it.
      growthLeftOfMouse;
    grownSoFar += extraSize;
    return shift;
  });

  return {
    parts,
    scales: parts.map(
      (part, index) => 1 + (extraSizes[index] ?? 0) / sizeOf(part),
    ),
    shifts,
    backgroundStartShift: -growthLeftOfMouse,
    extraLength: grownSoFar,
    lengthRatio: sizeOf(dock) ? 1 + grownSoFar / sizeOf(dock) : 1,
  };
}

/**
 * How close the mouse is to an icon: 1 when the mouse is on the icon's middle,
 * 0 when it is `reach` pixels away or more.
 *
 * `distanceFromMouse` is the gap between the mouse and the icon's middle.
 *
 * In between, the number goes down along a smooth curve (like CSS
 * `ease-in-out`), not a straight line, so icon sizes change gently.
 * Cosine is used only because it is a ready-made smooth curve.
 */
function closeness(distanceFromMouse: number, reach: number) {
  // Far away icons don't grow. (Past this point the curve would go up again.)
  if (Math.abs(distanceFromMouse) >= reach) return 0;
  return (1 + Math.cos((Math.PI * distanceFromMouse) / reach)) / 2;
}

/** Keeps a number between 0 and 1. */
function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}
