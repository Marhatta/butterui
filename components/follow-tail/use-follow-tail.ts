import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { isAtEnd, isNearEnd, scrollEndOf } from "./follow-tail-position";
import { isCounted, lastRowInView } from "./follow-tail-rows";
import { clearSelectedText, hasSelectedText } from "./follow-tail-selection";
import { useContentChanges } from "./use-content-changes";
import { useContentSize } from "./use-content-size";
import { useDivider } from "./use-divider";
import { useKeepPlace } from "./use-keep-place";
import { useLongRows } from "./use-long-rows";
import { useNewRows } from "./use-new-rows";
import { useRowEntrance } from "./use-row-entrance";
import { useScrollIntent } from "./use-scroll-intent";
import { useTailGlide } from "./use-tail-glide";
import { useTailPill } from "./use-tail-pill";

/** Decides when to follow the end, and when to leave people where they are. */
export function useFollowTail(
  scrollerRef: RefObject<HTMLElement | null>,
  following: boolean,
  setFollowing: (following: boolean) => void,
  options: { stopAtLongRows: boolean; hasDivider: boolean },
) {
  const [content, setContent] = useState<HTMLElement | null>(null);

  // Scrolling and new content can come faster than React renders, so the answer
  // is also kept here.
  const isFollowing = useRef(following);
  useLayoutEffect(() => {
    isFollowing.current = following;
  });

  const place = useKeepPlace(scrollerRef, content);
  const glide = useTailGlide(scrollerRef, place.rememberView);
  const newRows = useNewRows(content);
  const longRows = useLongRows(scrollerRef, content, options.stopAtLongRows);
  const divider = useDivider(content, options.hasDivider);
  const fadeInRows = useRowEntrance(content);
  const compareSize = useContentSize(scrollerRef);
  const pill = useTailPill(scrollerRef, content, {
    isFollowing,
    news: newRows.news,
    divider,
  });

  function changeFollowing(next: boolean) {
    if (isFollowing.current === next) return;
    isFollowing.current = next;
    setFollowing(next);
  }

  function pauseFollowing() {
    glide.stop();
    changeFollowing(false);
    pill.updatePill();
  }

  /** Goes to the end, or to the start of a long row, which also pauses. */
  function goToEnd(options?: { instant: boolean }) {
    glide.to(longRows.getFurthestPosition, {
      ...options,
      onArrive() {
        const scroller = scrollerRef.current;
        if (!scroller || isAtEnd(scroller)) return;
        // It stopped before the end, so this is the start of a long row.
        pauseFollowing();
        newRows.countNewRows(true);
      },
    });
  }

  /** Goes to the end, unless people have selected text. It would slide away. */
  function catchUp(options?: { instant: boolean }) {
    const scroller = scrollerRef.current;
    if (!scroller || isAtEnd(scroller)) return;
    if (hasSelectedText(scroller)) pauseFollowing();
    else goToEnd(options);
  }

  /** People have seen everything up to here. */
  function handleReachedEnd() {
    newRows.markAllSeen();
    longRows.markPassed();
    divider.expire();
  }

  /** Counts what's new, and puts the line above the first new row. */
  function updateNews(hasGrown: boolean) {
    const firstNewRow = newRows.countNewRows(hasGrown);
    if (options.hasDivider && firstNewRow) divider.markFirstNew(firstNewRow);
  }

  const isHolding = useScrollIntent(scrollerRef, {
    onScroll() {
      const scroller = scrollerRef.current;
      if (!scroller) return;
      const previousTop = place.lastView.current.top;
      place.rememberView();

      // Only people move it up. The browser also does when content gets shorter,
      // but then it's still at the end.
      if (scroller.scrollTop < previousTop && !isAtEnd(scroller))
        pauseFollowing();
      else if (scroller.scrollTop > previousTop && isNearEnd(scroller))
        changeFollowing(true);

      // The number goes down as people read.
      if (!isFollowing.current && newRows.news.newRowCount > 0) {
        const { rows } = place.lastView.current;
        newRows.markSeenUpTo(lastRowInView(rows, scroller, content));
        updateNews(false);
      }
      pill.updatePill();
    },
    onScrollUp() {
      // At the very top (0) there's nowhere to go, so nothing changes.
      if (scrollerRef.current?.scrollTop) pauseFollowing();
    },
    onHold: glide.stop,
    onRelease() {
      if (!isFollowing.current) return;
      catchUp();
      // `catchUp` pauses when text is selected, so this checks again.
      if (isFollowing.current) newRows.markAllSeen();
      else updateNews(true);
    },
  });

  /** People are following, so they see the rows that were just added. */
  function markAddedRowsSeen(addedRows: Node[], scroller: HTMLElement) {
    // With selected text the view stays where it is, so they don't.
    if (hasSelectedText(scroller) && !isAtEnd(scroller)) return;
    newRows.markSeen(addedRows);
    const firstAddedRow = addedRows.find(isCounted);
    if (!firstAddedRow) return;
    // On another tab, people miss these. The line shows where they left.
    if (document.hidden && options.hasDivider)
      divider.markFirstNew(firstAddedRow);
    // They saw the end and more came, so the old line is out of date.
    else divider.removeDivider();
  }

  useContentChanges(scrollerRef, content, (addedRows) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    // The app may have just scrolled up itself, and the scroll event for that
    // comes later.
    if (scroller.scrollTop < place.lastView.current.top && !isAtEnd(scroller))
      pauseFollowing();

    fadeInRows(addedRows);
    const addedAbove = place.restoreView();
    const { hasGrownBelow, hasShrunk } = compareSize(addedAbove);

    if (isFollowing.current && !isHolding.current) {
      markAddedRowsSeen(addedRows, scroller);
      // A long list that has just loaded opens at its end, with no movement.
      const isLong = scroller.scrollHeight > scroller.clientHeight * 2;
      catchUp({ instant: scroller.scrollTop === 0 && isLong });
    }
    // The rest went away, for example when a log is cleared.
    if (hasShrunk && isAtEnd(scroller)) changeFollowing(true);

    if (!isFollowing.current) {
      // Rows that don't count, such as "typing…", aren't news.
      const isNews = addedRows.length === 0 || addedRows.some(isCounted);
      updateNews(hasGrownBelow && isNews);
    }
    divider.updatePosition();
    pill.updatePill();
  });

  // The first time, or when the app swapped the content for another one.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the content is new, not on every render
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !content) return;
    compareSize();
    handleReachedEnd();
    if (following) glide.to(() => scrollEndOf(scroller), { instant: true });
    else place.rememberView();
    pill.updatePill();
  }, [content]);

  // Each time following starts or stops.
  const wasFollowing = useRef(following);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when `following` changes, not on every render
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const hasChanged = wasFollowing.current !== following;
    wasFollowing.current = following;
    if (!scroller || !content || !hasChanged) return;

    if (!following) {
      glide.stop();
      pill.updatePill();
      return;
    }
    handleReachedEnd();
    if (!isHolding.current) goToEnd();
    // The pill is about to go away. Without this, keyboard users who are on it
    // would lose their place on the page.
    if (document.activeElement?.closest("[data-follow-tail-pill]"))
      scroller.focus({ preventScroll: true });
  }, [following]);

  function goToPillGoal() {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    clearSelectedText(scroller);

    const position = pill.getGoalPosition();
    // With only a few new rows, that spot is in view at the end as well. The
    // effect above does the scrolling once `following` is on.
    if (position === null || position >= scrollEndOf(scroller))
      changeFollowing(true);
    // Goes there without following, so people can read on from that spot.
    else glide.to(() => pill.getGoalPosition() ?? 0);
  }

  return {
    setContent,
    showPill: pill.isAwayFromEnd && !following,
    showDivider: divider.firstNewRow !== null,
    dividerRef: divider.dividerRef,
    news: { ...newRows.news, pillGoal: pill.pillGoal },
    goToPillGoal,
  };
}
