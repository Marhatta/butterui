import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import type { PillGoal } from "./follow-tail-context";
import {
  endOf,
  isAtEnd,
  isNearEnd,
  positionOf,
  SLACK,
} from "./follow-tail-position";
import { isCounted, lastInView } from "./follow-tail-rows";
import { clearSelectedText, hasSelectedText } from "./follow-tail-selection";
import { useContentChanges } from "./use-content-changes";
import { useDivider } from "./use-divider";
import { useKeepPlace } from "./use-keep-place";
import { useLongRows } from "./use-long-rows";
import { useNewRows } from "./use-new-rows";
import { useRowEntrance } from "./use-row-entrance";
import { useScrollIntent } from "./use-scroll-intent";
import { useTailGlide } from "./use-tail-glide";

/** Decides when to follow the end, and when to leave people where they are. */
export function useFollowTail(
  scrollerRef: RefObject<HTMLElement | null>,
  following: boolean,
  setFollowing: (following: boolean) => void,
  options: { stopAtLongRows: boolean; hasDivider: boolean },
) {
  const [content, setContent] = useState<HTMLElement | null>(null);
  const [awayFromEnd, setAwayFromEnd] = useState(false);
  const { place, remember, restore } = useKeepPlace(scrollerRef, content);
  const glide = useTailGlide(scrollerRef, remember);
  const { news, see, seeAll, seeUpTo, count } = useNewRows(content);
  const longRows = useLongRows(scrollerRef, content, options.stopAtLongRows);
  const divider = useDivider(content, options.hasDivider);
  const enter = useRowEntrance(content);
  const [goal, setGoal] = useState<PillGoal>("end");
  const size = useRef({ width: 0, height: 0 });

  // Scrolling and new content can come faster than React renders, so the answer
  // is also kept here.
  const followingNow = useRef(following);
  useLayoutEffect(() => {
    followingNow.current = following;
  });

  function change(next: boolean) {
    if (followingNow.current === next) return;
    followingNow.current = next;
    setFollowing(next);
  }

  /** The scroll position of the first new row that's important. */
  function importantTarget() {
    const row = news.importantRow;
    // The row may be gone by now, such as an old log line.
    if (!content || row?.parentElement !== content) return null;
    return positionOf(row.offsetTop, content);
  }

  /** The first thing that's still further down than what people see. */
  function nextGoal(scroller: HTMLElement): PillGoal {
    const isBelow = (top: number | null) =>
      top !== null && top > scroller.scrollTop + SLACK;
    if (isBelow(importantTarget())) return "important";
    if (news.newRows > 0 && isBelow(divider.target())) return "divider";
    return "end";
  }

  /** Decides if the pill shows, and where it goes. */
  function updatePill() {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    // The pill only shows once people are away from the end.
    setAwayFromEnd(!followingNow.current && !isNearEnd(scroller));
    setGoal(nextGoal(scroller));
  }

  function pause() {
    glide.stop();
    change(false);
    updatePill();
  }

  /** Goes to the end, unless people have selected text. It would slide away. */
  function catchUp(options?: { instant: boolean }) {
    const scroller = scrollerRef.current;
    if (!scroller || isAtEnd(scroller)) return;
    if (hasSelectedText(scroller)) pause();
    else goToEnd(options);
  }

  /** Goes to the end, or to the start of a long row, which also pauses. */
  function goToEnd(options?: { instant: boolean }) {
    glide.to(longRows.limit, {
      ...options,
      onArrive() {
        const scroller = scrollerRef.current;
        if (!scroller || isAtEnd(scroller)) return;
        // It stopped before the end, so this is the start of a long row.
        pause();
        count(true);
      },
    });
  }

  /** People have seen everything up to here. */
  function arrive() {
    seeAll();
    longRows.pass();
    divider.expire();
  }

  /** Counts what's new, and puts the line above the first new row. */
  function countNews(grew: boolean) {
    const firstNew = count(grew);
    if (options.hasDivider && firstNew) divider.mark(firstNew);
  }

  const holding = useScrollIntent(scrollerRef, {
    onScroll() {
      const scroller = scrollerRef.current;
      if (!scroller) return;
      // Where they were before this scroll.
      const { top } = place.current;
      remember();

      // Only people move it up. The browser also does when content gets shorter,
      // but then it's still at the end.
      if (scroller.scrollTop < top && !isAtEnd(scroller)) pause();
      else if (scroller.scrollTop > top && isNearEnd(scroller)) change(true);

      // The number goes down as people read.
      if (!followingNow.current && news.newRows > 0) {
        seeUpTo(lastInView(place.current.rows, scroller, content));
        countNews(false);
      }
      updatePill();
    },
    onScrollUp() {
      // At the very top (0) there's nowhere to go, so nothing changes.
      if (scrollerRef.current?.scrollTop) pause();
    },
    onHold: glide.stop,
    onRelease() {
      if (!followingNow.current) return;
      catchUp();
      // `catchUp` pauses when text is selected, so this checks again.
      if (followingNow.current) seeAll();
      else countNews(true);
    },
  });

  useContentChanges(scrollerRef, content, (addedRows) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    // The app may have just scrolled up itself, and the scroll event for that
    // comes later.
    if (scroller.scrollTop < place.current.top && !isAtEnd(scroller)) pause();

    enter(addedRows);
    const before = size.current;
    const addedAbove = restore();
    const now = measure(scroller);
    size.current = now;

    // Everything got this much taller. Without the part that came in above,
    // what's left was added below. A new width only wraps text in another way,
    // so that isn't news.
    const addedBelow = now.height - before.height - addedAbove;
    // Rows that don't count, such as "typing…", aren't news either.
    const onlyUncounted = addedRows.length > 0 && !addedRows.some(isCounted);
    const grew =
      addedBelow > SLACK && now.width === before.width && !onlyUncounted;

    if (followingNow.current && !holding.current) {
      // With selected text the view stays where it is, so new rows aren't seen.
      if (!hasSelectedText(scroller) || isAtEnd(scroller)) {
        see(addedRows);
        const added = addedRows.find(isCounted);
        // On another tab, people miss these. The line shows where they left.
        if (added && document.hidden && options.hasDivider) divider.mark(added);
        // They saw the end and more came, so the old line is out of date.
        else if (added) divider.clear();
      }
      // A long list that has just loaded opens at its end, with no movement.
      const screens = now.height / scroller.clientHeight;
      catchUp({ instant: scroller.scrollTop === 0 && screens > 2 });
    }
    // The rest went away, for example when a log is cleared.
    if (now.height < before.height && isAtEnd(scroller)) change(true);

    if (!followingNow.current) countNews(grew);
    divider.position();
    updatePill();
  });

  // News is counted a render after it arrives, so the pill checks again.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when there's something else to go to
  useLayoutEffect(updatePill, [divider.row, news]);

  // Opens at the end, and goes there each time following starts again.
  const opened = useRef<HTMLElement | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when following starts or the content is new, not on every render
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !content) return;
    const isNew = opened.current !== content;
    opened.current = content;
    // The first time, or when the app swapped the content for another one.
    if (isNew) {
      size.current = measure(scroller);
      arrive();
      if (following) glide.to(() => endOf(scroller), { instant: true });
      else remember();
      updatePill();
      return;
    }
    if (!following) {
      glide.stop();
      updatePill();
      return;
    }
    arrive();
    if (!holding.current) goToEnd();
    // The pill is about to go away. Without this, keyboard users who are on it
    // would lose their place on the page.
    if (document.activeElement?.closest("[data-follow-tail-pill]")) {
      scroller.focus({ preventScroll: true });
    }
  }, [content, following]);

  function jump() {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    clearSelectedText(scroller);

    const target = goal === "important" ? importantTarget : divider.target;
    const top = goal === "end" ? null : target();
    // With only a few new rows, that spot is in view at the end as well. The
    // effect above does the scrolling once `following` is on.
    if (top === null || top >= endOf(scroller)) change(true);
    // Goes there without following, so people can read on from that spot.
    else glide.to(() => target() ?? 0);
  }

  return {
    setContent,
    showPill: awayFromEnd && !following,
    showDivider: divider.row !== null,
    dividerRef: divider.dividerRef,
    news: { ...news, goal },
    jump,
  };
}

function measure(scroller: HTMLElement) {
  return { width: scroller.clientWidth, height: scroller.scrollHeight };
}
