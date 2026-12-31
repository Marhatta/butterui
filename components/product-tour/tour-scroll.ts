// In pixels. Keeps the target clear of the screen's edges and most sticky headers.
const SPACE = 24;
const SPACE_ABOVE = 96;

type Options = {
  /** The part of the screen that no sheet or keyboard covers, in pixels from the top. */
  freeArea: { top: number; bottom: number };
  smooth: boolean;
};

/**
 * Scrolls the target into view if it isn't yet, also inside a list that scrolls
 * by itself. Returns what `getBox` gives at the place where the target will stop.
 *
 * The card needs that place before the scroll starts, or it would keep changing
 * sides on the way. So this scrolls there at once, measures, goes back, and only
 * then scrolls smoothly. The browser draws nothing in between, so people never
 * see it.
 */
export function scrollToTarget<Box>(
  target: Element,
  getBox: () => Box,
  { freeArea, smooth }: Options,
): Box {
  const scrollers = scrollersOf(target);
  const oldPositions = scrollers.map(scrollPositionOf);

  // The browser leaves this much space around the target when it scrolls.
  const { style } = target as HTMLElement;
  // The whole style, because your app may have set only one side of the margin.
  const oldStyle = style.cssText;
  style.scrollMargin = `${SPACE}px`;

  // "nearest" doesn't move anything that's already in view.
  jumpTo(target, "nearest");
  const hasMoved = scrollers.some(
    (scroller, index) => !isAt(scroller, oldPositions[index]),
  );
  const box = target.getBoundingClientRect();
  const isCovered = box.bottom > freeArea.bottom || box.top < freeArea.top;

  if (hasMoved || isCovered || isUnderSomething(target)) {
    // Centered, a tall target would leave no room for the card. So one that takes
    // up more than 60% goes to the top instead.
    const isTall = box.height > (freeArea.bottom - freeArea.top) * 0.6;
    if (isTall) style.scrollMarginTop = `${SPACE_ABOVE}px`;
    jumpTo(target, isTall ? "start" : "center");
    // The browser put the target in the middle of the whole screen. A sheet or a
    // keyboard covers some of that, so this moves it on to the middle of the part
    // that's free.
    const middle = document.documentElement.clientHeight / 2;
    const distance = middle - (freeArea.top + freeArea.bottom) / 2;
    if (distance && !isTall) movePage(target, distance);
  }

  style.cssText = oldStyle;
  const boxAfterScroll = getBox();

  if (smooth) {
    const newPositions = scrollers.map(scrollPositionOf);
    scrollers.forEach((scroller, index) => {
      if (isAt(scroller, oldPositions[index])) return;
      scroller.scrollTo({ ...oldPositions[index], behavior: "instant" });
      scroller.scrollTo({ ...newPositions[index], behavior: "smooth" });
    });
  }
  return boxAfterScroll;
}

/** Whether something of your page lies on top of the target, such as a sticky header. */
function isUnderSomething(target: Element) {
  const { left, top, width, height } = target.getBoundingClientRect();
  // Just inside the top and bottom edge.
  return [top + 4, top + height - 4].some((y) => {
    const above = document
      .elementsFromPoint(left + width / 2, y)
      .find((element) => !element.closest("[data-tour-layer]"));
    return above && !target.contains(above) && !above.contains(target);
  });
}

type ScrollPosition = { left: number; top: number };

const scrollPositionOf = ({
  scrollLeft,
  scrollTop,
}: Element): ScrollPosition => ({
  left: scrollLeft,
  top: scrollTop,
});

const isAt = ({ scrollLeft, scrollTop }: Element, position?: ScrollPosition) =>
  scrollLeft === position?.left && scrollTop === position.top;

const jumpTo = (target: Element, block: ScrollLogicalPosition) =>
  target.scrollIntoView({ block, inline: "nearest", behavior: "instant" });

/** Scrolls the page down, unless the target stays where it is, such as a fixed tab bar. */
function movePage(target: Element, distance: number) {
  const top = target.getBoundingClientRect().top;
  window.scrollBy({ top: distance, behavior: "instant" });
  if (target.getBoundingClientRect().top === top)
    window.scrollBy({ top: -distance, behavior: "instant" });
}

/** Everything around the target that could scroll, up to the page itself. */
function scrollersOf(target: Element) {
  const scrollers: Element[] = [];
  let element = target.parentElement;
  while (element) {
    scrollers.push(element);
    element = element.parentElement;
  }
  return scrollers;
}
