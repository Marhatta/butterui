"use client";

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type PointerEvent,
  useImperativeHandle,
  useRef,
} from "react";
import { cn } from "@/lib/utils";
import { DockBackground } from "./dock-background";
import { DockContext } from "./dock-context";
import { pointerPositionIn } from "./dock-magnify";
import { type DockSide, isVertical, SIDES } from "./dock-sides";
import { useDockGrowth } from "./use-dock-growth";
import { useDockQuiet } from "./use-dock-quiet";
import { useDockTouch } from "./use-dock-touch";
import { useRovingFocus } from "./use-roving-focus";

// Everything the dock offers is imported from this file.
export { DockBadge, type DockBadgeProps } from "./dock-badge";
export { DockItem, type DockItemProps } from "./dock-item";
export { DockSeparator, type DockSeparatorProps } from "./dock-separator";
export type { DockSide } from "./dock-sides";

export type DockProps = ComponentPropsWithoutRef<"div"> & {
  /** The edge of the screen the dock sits on. Items grow away from it. "left" and "right" make a column. They are screen edges, so they don't flip on right-to-left pages. */
  side?: DockSide;
  /** The size of the item under the pointer or finger. 1.3 is 30% bigger, 1 turns growing off. */
  magnify?: number;
  /** How far from the pointer, in pixels, items still grow. */
  reach?: number;
} & DockName;

/**
 * A toolbar needs a name, such as "Apps", so screen readers can say what the
 * group is for. Either `aria-label` or `aria-labelledby` is required.
 */
type DockName =
  | { "aria-label": string; "aria-labelledby"?: string }
  | { "aria-label"?: string; "aria-labelledby": string };

/** A row or column of icons that grow as the pointer or a finger comes near, like the macOS dock. */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const Dock = forwardRef<HTMLDivElement, DockProps>(function Dock(
  {
    side = "bottom",
    magnify = 1.3,
    reach = 100,
    className,
    children,
    onPointerEnter,
    onPointerDown,
    onPointerMove,
    onPointerLeave,
    onPointerCancel,
    onTouchEnd,
    onContextMenu,
    onDragStart,
    onFocus,
    onBlur,
    onKeyDown,
    ...props
  },
  ref,
) {
  const vertical = isVertical(side);
  const dock = useRef<HTMLDivElement | null>(null);
  // The app's `ref` gets the same element.
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(
    ref,
    () => dock.current,
    [],
  );
  const growth = useDockGrowth(dock, { magnify, reach, vertical });
  const touch = useDockTouch(dock, vertical, growth);
  const rovingFocus = useRovingFocus(dock, "[data-dock-control]", vertical);
  // Escape hides the name labels until the pointer comes back or focus moves.
  const { areLabelsHidden, showLabels } = useDockQuiet();

  function followMouse(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const { x, y } = pointerPositionIn(event.currentTarget, event);
    growth.growAt(vertical ? y : x);
  }

  return (
    <DockContext.Provider value={{ positions: growth.positions, side }}>
      <div
        role="toolbar"
        {...props}
        ref={dock}
        aria-orientation={vertical ? "vertical" : "horizontal"}
        data-side={side}
        data-quiet={areLabelsHidden || undefined}
        // Your own handlers always run first.
        onPointerEnter={inOrder(onPointerEnter, showLabels)}
        onPointerMove={inOrder(onPointerMove, touch.onPointerMove, followMouse)}
        onPointerLeave={inOrder(onPointerLeave, growth.resetSizes)}
        onPointerDown={inOrder(onPointerDown, touch.onPointerDown)}
        // The browser took the finger, such as for a zoom, so it isn't choosing an item.
        onPointerCancel={inOrder(onPointerCancel, touch.endTouch)}
        onTouchEnd={inOrder(onTouchEnd, touch.onTouchEnd)}
        onContextMenu={inOrder(onContextMenu, touch.preventMenuAndDrag)}
        onDragStart={inOrder(onDragStart, touch.preventMenuAndDrag)}
        onFocus={inOrder(
          onFocus,
          rovingFocus.onFocus,
          showLabels,
          growth.growAtFocus,
        )}
        onBlur={inOrder(onBlur, (event) => {
          // Only when focus leaves the dock, not when it moves between items.
          const isStillInside = event.currentTarget.contains(
            event.relatedTarget,
          );
          if (!isStillInside) growth.resetAll();
        })}
        onKeyDown={inOrder(onKeyDown, rovingFocus.onKeyDown)}
        className={cn(
          // Keep `relative`: the maths measures items from the dock's edge.
          "group/dock relative inline-flex gap-2 p-2",
          // A slide that starts at a slant would otherwise scroll the page, and
          // the browser takes the finger away from the dock. Zooming still works.
          "touch-pinch-zoom",
          // A finger that rests on an item shouldn't select text or open a link
          // preview.
          "select-none [-webkit-touch-callout:none]",
          SIDES[side].dock,
          className,
        )}
      >
        <DockBackground vertical={vertical} />
        {children}
      </div>
    </DockContext.Provider>
  );
});

/** Makes one event handler that runs all of these, one after the other. */
function inOrder<Event>(
  ...handlers: (((event: Event) => unknown) | undefined)[]
) {
  return (event: Event) => {
    for (const handler of handlers) handler?.(event);
  };
}
