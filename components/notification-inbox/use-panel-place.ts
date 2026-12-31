import { type RefObject, useEffect, useState } from "react";

// In pixels: the space to the edge of the screen, and to the bell.
const EDGE_GAP = 16;
const BELL_GAP = 8;
const PANEL_WIDTH = 400;
const PANEL_HEIGHT = 560;
/** Below this width the panel is a sheet at the bottom of the screen. */
const SHEET_BELOW = 640;

type PanelPosition =
  | { kind: "sheet" }
  | {
      kind: "panel";
      style: {
        left: number;
        width: number;
        height: number;
        top?: number;
        bottom?: number;
        /** The middle of the bell, so the panel grows out of it. */
        transformOrigin: string;
      };
    };

/**
 * Says where the panel goes: next to the bell, or at the bottom on a phone.
 * `null` until the bell is measured.
 */
export function usePanelPlace(bell: RefObject<HTMLElement | null>) {
  const [position, setPosition] = useState<PanelPosition | null>(null);

  useEffect(() => {
    const update = () => {
      if (bell.current) setPosition(findPosition(bell.current));
    };
    update();
    window.addEventListener("resize", update);
    // `true` also hears scrolling inside other elements. Lists in the panel
    // scroll too, but that never moves the bell.
    window.addEventListener("scroll", update, { capture: true, passive: true });
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [bell]);

  return position;
}

function findPosition(bell: HTMLElement): PanelPosition {
  // Without the page's scrollbar.
  const { clientWidth, clientHeight } = document.documentElement;
  if (clientWidth < SHEET_BELOW) return { kind: "sheet" };

  const bellBox = bell.getBoundingClientRect();
  const bellMiddle = bellBox.left + bellBox.width / 2;

  // Lines up with the bell on the side that has more room.
  const isOnRight = bellMiddle > clientWidth / 2;
  const alignedLeft = isOnRight ? bellBox.right - PANEL_WIDTH : bellBox.left;
  // Moved in from the edge if it would stick out on the right or the left.
  const left = Math.max(
    EDGE_GAP,
    Math.min(alignedLeft, clientWidth - PANEL_WIDTH - EDGE_GAP),
  );

  // Opens up only if it doesn't fit below, and there's more room above.
  const spaceBelow = clientHeight - bellBox.bottom - BELL_GAP - EDGE_GAP;
  const spaceAbove = bellBox.top - BELL_GAP - EDGE_GAP;
  const opensDown = spaceBelow >= PANEL_HEIGHT || spaceBelow >= spaceAbove;

  return {
    kind: "panel",
    style: {
      left,
      width: PANEL_WIDTH,
      height: Math.min(PANEL_HEIGHT, opensDown ? spaceBelow : spaceAbove),
      ...(opensDown
        ? { top: bellBox.bottom + BELL_GAP }
        : // `bottom` counts up from the bottom of the screen.
          { bottom: clientHeight - bellBox.top + BELL_GAP }),
      // Counted from the panel's own left edge, not the screen's.
      transformOrigin: `${bellMiddle - left}px ${opensDown ? "top" : "bottom"}`,
    },
  };
}
