import { createContext, useContext } from "react";

export type TourControls = {
  /** The `id` of the step on screen. */
  stepId: string;
  /** Its place in the tour. The first step is 0. */
  index: number;
  /** How many steps there are. */
  count: number;
  /** Goes to the next step. On the last one, it finishes the tour. */
  next: () => void;
  back: () => void;
  /** Jumps to the step with this `id`. */
  goTo: (id: string) => void;
  /** The button people pressed, while the tour gets a slow step ready. Null when nothing is loading. */
  loadingButton: "next" | "back" | null;
  /** Closes the tour without finishing it. */
  close: () => void;
};

export const TourContext = createContext<TourControls | null>(null);

/** Moves the tour from your own buttons. Works in a step's `content`, `media` and `actions`. */
export function useTour() {
  const tour = useContext(TourContext);
  if (!tour) throw new Error("useTour only works inside a tour step.");
  return tour;
}
