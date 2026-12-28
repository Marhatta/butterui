/** The edge of the screen the dock sits on. Items grow away from it. */
export type DockSide = "bottom" | "top" | "left" | "right";

/** Whether items on this side run top to bottom. */
export function isVertical(side: DockSide) {
  return side === "left" || side === "right";
}

/**
 * What changes with the side. Items grow away from the screen edge, the name
 * shows on the far side, and the active bar sits on the edge side. A finger
 * that slides along the dock picks an item, and one that moves across it still
 * scrolls the page (`touch-pan-*`).
 */
export const SIDES: Record<
  DockSide,
  { dock: string; item: string; label: string; bar: string; away: 1 | -1 }
> = {
  bottom: {
    dock: "flex-row items-end touch-pan-y touch-pinch-zoom",
    item: "origin-bottom",
    label: "bottom-full left-1/2 mb-2 -translate-x-1/2",
    bar: "top-full left-1/2 mt-[3px] h-[3px] w-3 -translate-x-1/2",
    away: -1,
  },
  top: {
    dock: "flex-row items-start touch-pan-y touch-pinch-zoom",
    item: "origin-top",
    label: "top-full left-1/2 mt-2 -translate-x-1/2",
    bar: "bottom-full left-1/2 mb-[3px] h-[3px] w-3 -translate-x-1/2",
    away: 1,
  },
  left: {
    dock: "flex-col items-start touch-pan-x touch-pinch-zoom",
    item: "origin-left",
    label: "left-full top-1/2 ml-2 -translate-y-1/2",
    bar: "right-full top-1/2 mr-[3px] h-3 w-[3px] -translate-y-1/2",
    away: 1,
  },
  right: {
    dock: "flex-col items-end touch-pan-x touch-pinch-zoom",
    item: "origin-right",
    label: "right-full top-1/2 mr-2 -translate-y-1/2",
    bar: "left-full top-1/2 ml-[3px] h-3 w-[3px] -translate-y-1/2",
    away: -1,
  },
};
