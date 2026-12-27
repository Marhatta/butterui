import { type MotionValue, motionValue } from "motion/react";
import { createContext } from "react";
import { AT_REST, type DockPositions } from "./dock-magnify";
import type { DockSide } from "./dock-sides";

export type DockContextValue = {
  positions: MotionValue<DockPositions>;
  side: DockSide;
};

// Outside a dock, items stay at rest.
export const DockContext = createContext<DockContextValue>({
  positions: motionValue(AT_REST),
  side: "bottom",
});
