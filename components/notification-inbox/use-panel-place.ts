import { type RefObject, useEffect, useState } from "react";

// In pixels: the space to the edge of the screen, and to the bell.
const EDGE = 16;
const GAP = 8;
const WIDTH = 400;
const HEIGHT = 560;
/** Below this width the panel is a sheet at the bottom of the screen. */
const SHEET_BELOW = 640;

type PanelPlace =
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
  const [place, setPlace] = useState<PanelPlace | null>(null);

  useEffect(() => {
    const update = () => {
      if (bell.current) setPlace(findPlace(bell.current));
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

  return place;
}

function findPlace(bell: HTMLElement): PanelPlace {
  // Without the page's scrollbar.
  const { clientWidth, clientHeight } = document.documentElement;
  if (clientWidth < SHEET_BELOW) return { kind: "sheet" };

  const box = bell.getBoundingClientRect();
  const middle = box.left + box.width / 2;

  // Lines up with the bell on the side that has more room.
  const onRight = middle > clientWidth / 2;
  const wanted = onRight ? box.right - WIDTH : box.left;
  const left = Math.max(EDGE, Math.min(wanted, clientWidth - WIDTH - EDGE));

  // Opens up only if it doesn't fit below, and there's more room above.
  const below = clientHeight - box.bottom - GAP - EDGE;
  const above = box.top - GAP - EDGE;
  const opensDown = below >= HEIGHT || below >= above;

  return {
    kind: "panel",
    style: {
      left,
      width: WIDTH,
      height: Math.min(HEIGHT, opensDown ? below : above),
      ...(opensDown
        ? { top: box.bottom + GAP }
        : { bottom: clientHeight - box.top + GAP }),
      transformOrigin: `${middle - left}px ${opensDown ? "top" : "bottom"}`,
    },
  };
}
