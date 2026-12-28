import { createContext } from "react";

/** Where the pill goes: a row marked as important, the "New" line or the end. */
export type PillGoal = "important" | "divider" | "end";

export type FollowTailContextValue = {
  /** `FollowTailContent` hands over its element here. */
  setContent: (content: HTMLElement | null) => void;
  /** How many rows arrived since people scrolled away. */
  newRows: number;
  /** Whether anything arrived, including text added to the last row. */
  hasNew: boolean;
  /** How many of the new rows are important. */
  importantRows: number;
  /** What the first important one is, such as "error". */
  importantWord: string;
  goal: PillGoal;
  /** Goes to the goal. */
  jump: () => void;
};

export const FollowTailContext = createContext<FollowTailContextValue>({
  setContent: () => {},
  newRows: 0,
  hasNew: false,
  importantRows: 0,
  importantWord: "",
  goal: "end",
  jump: () => {},
});
