import { type RefObject, useEffect, useState } from "react";

// In pixels: the space to the edge of the screen, and to the button.
const EDGE_GAP = 16;
const BUTTON_GAP = 8;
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
        /** The middle of the button, so the panel grows out of it. */
        transformOrigin: string;
      };
    };

/**
 * Says where the panel goes: next to the button that opens it, or at the bottom
 * on a phone. `null` until the button is measured.
 */
export function usePanelPlace(button: RefObject<HTMLElement | null>) {
  const [position, setPosition] = useState<PanelPosition | null>(null);

  useEffect(() => {
    const update = () => {
      if (button.current) setPosition(findPosition(button.current));
    };
    update();
    window.addEventListener("resize", update);
    // `true` also hears scrolling inside other elements. Lists in the panel
    // scroll too, but that never moves the button.
    window.addEventListener("scroll", update, { capture: true, passive: true });
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [button]);

  return position;
}

function findPosition(button: HTMLElement): PanelPosition {
  // Without the page's scrollbar.
  const { clientWidth, clientHeight } = document.documentElement;
  if (clientWidth < SHEET_BELOW) return { kind: "sheet" };

  const box = button.getBoundingClientRect();
  const middle = box.left + box.width / 2;

  // Lines up with the button on the side that has more room.
  const isOnRight = middle > clientWidth / 2;
  const alignedLeft = isOnRight ? box.right - PANEL_WIDTH : box.left;
  // Moved in from the edge if it would stick out on the right or the left.
  const left = Math.max(
    EDGE_GAP,
    Math.min(alignedLeft, clientWidth - PANEL_WIDTH - EDGE_GAP),
  );

  // Opens up only if it doesn't fit below, and there's more room above.
  const spaceBelow = clientHeight - box.bottom - BUTTON_GAP - EDGE_GAP;
  const spaceAbove = box.top - BUTTON_GAP - EDGE_GAP;
  const opensDown = spaceBelow >= PANEL_HEIGHT || spaceBelow >= spaceAbove;

  return {
    kind: "panel",
    style: {
      left,
      width: PANEL_WIDTH,
      height: Math.min(PANEL_HEIGHT, opensDown ? spaceBelow : spaceAbove),
      ...(opensDown
        ? { top: box.bottom + BUTTON_GAP }
        : // `bottom` counts up from the bottom of the screen.
          { bottom: clientHeight - box.top + BUTTON_GAP }),
      // Counted from the panel's own left edge, not the screen's.
      transformOrigin: `${middle - left}px ${opensDown ? "top" : "bottom"}`,
    },
  };
}
