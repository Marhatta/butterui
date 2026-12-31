import { type RefObject, useRef } from "react";
import { ROUNDING_SLACK } from "./follow-tail-position";

/** Tells how the content changed size since the last look. */
export function useContentSize(scrollerRef: RefObject<HTMLElement | null>) {
  const lastSize = useRef({ width: 0, height: 0 });

  /**
   * Looks again, and compares. `addedAbove` is how many pixels came in above
   * what people see. That part doesn't count as growth at the end.
   */
  function compareSize(addedAbove = 0) {
    const width = scrollerRef.current?.clientWidth ?? 0;
    const height = scrollerRef.current?.scrollHeight ?? 0;
    const previous = lastSize.current;
    lastSize.current = { width, height };

    // How much taller everything got, minus the part that came in above.
    const addedBelow = height - previous.height - addedAbove;
    return {
      // A new width only wraps text in another way, so that isn't news.
      hasGrownBelow: addedBelow > ROUNDING_SLACK && width === previous.width,
      hasShrunk: height < previous.height,
    };
  }

  return compareSize;
}
