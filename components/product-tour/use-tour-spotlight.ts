import type { TourBox } from "./tour-types";
import { type TourMove, useTourGlide } from "./use-tour-glide";

export type TourSpotlight = ReturnType<typeof useTourSpotlight>;

/** The lit area: its place, size and corners, which all move together. */
export function useTourSpotlight() {
  const x = useTourGlide();
  const y = useTourGlide();
  const width = useTourGlide();
  const height = useTourGlide();
  const radius = useTourGlide();

  /** Reads one box out of the five numbers: what to draw now, or where it ends up. */
  const read = (part: "animated" | "destination"): TourBox => ({
    x: x[part].get(),
    y: y[part].get(),
    width: width[part].get(),
    height: height[part].get(),
    radius: radius[part].get(),
  });

  function moveTo(box: TourBox, move: TourMove) {
    x.moveTo(box.x, move);
    y.moveTo(box.y, move);
    width.moveTo(box.width, move);
    height.moveTo(box.height, move);
    radius.moveTo(box.radius, move);
  }

  return {
    x,
    y,
    width,
    height,
    radius,
    readAnimated: () => read("animated"),
    readDestination: () => read("destination"),
    moveTo,
  };
}
