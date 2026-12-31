import { type RefObject, useLayoutEffect, useState } from "react";
import type { PillGoal } from "./follow-tail-context";
import {
  isNearEnd,
  ROUNDING_SLACK,
  scrollPositionFor,
} from "./follow-tail-position";
import type { useDivider } from "./use-divider";
import type { News } from "./use-new-rows";

type Options = {
  isFollowing: RefObject<boolean>;
  news: News;
  divider: ReturnType<typeof useDivider>;
};

/** Decides if the pill shows, and where it goes. */
export function useTailPill(
  scrollerRef: RefObject<HTMLElement | null>,
  content: HTMLElement | null,
  { isFollowing, news, divider }: Options,
) {
  const [isAwayFromEnd, setIsAwayFromEnd] = useState(false);
  const [pillGoal, setPillGoal] = useState<PillGoal>("end");

  /** The scroll position of a goal, or null if there's no such row. */
  function positionOf(goal: PillGoal) {
    if (goal === "divider") return divider.getScrollPosition();
    const row = news.importantRow;
    // The row may be gone by now, such as an old log line.
    if (goal === "end" || !content || row?.parentElement !== content)
      return null;
    return scrollPositionFor(row.offsetTop, content);
  }

  /** The first thing that's still further down than what people see. */
  function findGoal(scroller: HTMLElement): PillGoal {
    const isBelow = (goal: PillGoal) => {
      const position = positionOf(goal);
      return (
        position !== null && position > scroller.scrollTop + ROUNDING_SLACK
      );
    };
    if (isBelow("important")) return "important";
    if (news.newRowCount > 0 && isBelow("divider")) return "divider";
    return "end";
  }

  function updatePill() {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    setIsAwayFromEnd(!isFollowing.current && !isNearEnd(scroller));
    setPillGoal(findGoal(scroller));
  }

  // News is counted a render after it arrives, so the pill checks again.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when there's something else to go to
  useLayoutEffect(updatePill, [divider.firstNewRow, news]);

  return {
    isAwayFromEnd,
    pillGoal,
    updatePill,
    /** Where a press on the pill scrolls to, or null for the end. */
    getGoalPosition: () => positionOf(pillGoal),
  };
}
