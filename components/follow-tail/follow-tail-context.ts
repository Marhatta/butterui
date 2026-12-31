import { createContext } from "react";

/** Where the pill goes: a row marked as important, the "New" line or the end. */
export type PillGoal = "important" | "divider" | "end";

export type FollowTailContextValue = {
  /** `FollowTailContent` hands over its element here. */
  setContent: (content: HTMLElement | null) => void;
  /** How many rows arrived since people scrolled away. */
  newRowCount: number;
  /** Whether anything arrived, including text added to the last row. */
  hasNew: boolean;
  /** How many of the new rows are important. */
  importantRowCount: number;
  /** What the first important one is, such as "error". */
  importantLabel: string;
  pillGoal: PillGoal;
  /** Goes to the goal. */
  goToPillGoal: () => void;
};

export const FollowTailContext = createContext<FollowTailContextValue>({
  setContent: () => {},
  newRowCount: 0,
  hasNew: false,
  importantRowCount: 0,
  importantLabel: "",
  pillGoal: "end",
  goToPillGoal: () => {},
});
