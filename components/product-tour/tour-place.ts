import type { TourBox, TourSide } from "./tour-types";

/** "center": no target. "over": the target fills the screen, so the card sits on it. */
export type TourCardSide = TourSide | "center" | "over";

/** The part of the screen the card may use, in pixels. */
export type TourArea = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

type Options = {
  /** The lit area. */
  box: Omit<TourBox, "radius"> | null;
  cardSize: { width: number; height: number };
  cardArea: TourArea;
  isSheet: boolean;
  /** The side the step asks for. */
  preferredSide?: TourSide;
  /** The side it's on now. It stays there while it fits, so it doesn't hop while people scroll. */
  currentSide?: TourCardSide | null;
};

// Between the lit area and the card, with room for the arrow.
const GAP = 14;

const OPPOSITE = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
} as const;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, max));

/** Works out where the card goes. */
export function placeCard(options: Options): {
  side: TourCardSide;
  x: number;
  y: number;
} {
  const {
    box,
    cardSize,
    cardArea,
    isSheet,
    preferredSide = "bottom",
    currentSide,
  } = options;
  // `x` and `y` are the card's top left corner. To center it, half of the space
  // that's left over goes on each side.
  const middleX = (cardArea.left + cardArea.right - cardSize.width) / 2;
  const lowestY = cardArea.bottom - cardSize.height;

  if (!box) {
    const middleY = (cardArea.top + cardArea.bottom - cardSize.height) / 2;
    return { side: "center", x: middleX, y: isSheet ? lowestY : middleY };
  }

  // The space on each side of the target, minus the gap and the card. Below zero,
  // the card doesn't fit there. For example, above the target there's the space
  // from the top of the area to the top of the target.
  const room: Record<TourSide, number> = {
    top: box.y - GAP - cardArea.top - cardSize.height,
    bottom: cardArea.bottom - box.y - box.height - GAP - cardSize.height,
    left: box.x - GAP - cardArea.left - cardSize.width,
    right: cardArea.right - box.x - box.width - GAP - cardSize.width,
  };

  if (isSheet) {
    // Too tall for the space beside the sheet. The page can then still be
    // scrolled, to see the rest.
    if (box.height > lowestY - cardArea.top - GAP)
      return { side: "over", x: middleX, y: lowestY };

    // At the bottom, unless it would cover the target.
    const staysOnTop = currentSide === "top" && room.top >= 0;
    const isTop = staysOnTop || (room.bottom < 0 && room.top > room.bottom);
    return {
      side: isTop ? "top" : "bottom",
      x: middleX,
      y: isTop ? cardArea.top : lowestY,
    };
  }

  const sidesToTry: TourSide[] = [
    preferredSide,
    OPPOSITE[preferredSide],
    "bottom",
    "top",
    "right",
    "left",
  ];
  if (currentSide && currentSide in room)
    sidesToTry.unshift(currentSide as TourSide);
  const side = sidesToTry.find((candidate) => room[candidate] >= 0);
  if (!side) return { side: "over", x: middleX, y: lowestY };

  // The middle of the target, minus half the card, lines up both middles. Near
  // an edge, `clamp` keeps the whole card on the screen.
  const x = clamp(
    box.x + box.width / 2 - cardSize.width / 2,
    cardArea.left,
    cardArea.right - cardSize.width,
  );
  const y = clamp(
    box.y + box.height / 2 - cardSize.height / 2,
    cardArea.top,
    Math.max(cardArea.top, lowestY),
  );
  // Next to the target, with the gap in between. Above and to the left, the
  // card's own size comes off too, because its top left corner is what we place.
  const positions = {
    top: { x, y: Math.min(box.y - GAP - cardSize.height, lowestY) },
    bottom: { x, y: Math.max(box.y + box.height + GAP, cardArea.top) },
    left: { x: box.x - GAP - cardSize.width, y },
    right: { x: box.x + box.width + GAP, y },
  };
  return { side, ...positions[side] };
}
