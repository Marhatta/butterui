"use client";

import { useMotionValue, useReducedMotion } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  type FocusEvent,
  forwardRef,
  type PointerEvent,
  useRef,
} from "react";
import { cn } from "@/lib/utils";
import { DockBackground } from "./dock-background";
import { DockContext } from "./dock-context";
import { AT_REST, dockPositions } from "./dock-magnify";
import { setRef } from "./dock-ref";
import { type DockSide, isVertical, SIDES } from "./dock-sides";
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
  const reducedMotion = useReducedMotion();
  const vertical = isVertical(side);
  const dock = useRef<HTMLDivElement | null>(null);
  const positions = useMotionValue(AT_REST);
  const keys = useRovingFocus(dock, "[data-dock-control]", vertical);
  // Escape hides the name labels until the pointer comes back or focus moves.
  const { quiet, wake } = useDockQuiet();

  /** Grows the items near `at`, in pixels from the dock's start edge. */
  function growAt(at: number) {
    if (!dock.current || reducedMotion) return;
    positions.set(dockPositions(dock.current, at, magnify, reach, vertical));
  }

  /** Grows the item with keyboard focus. Returns false if there is none. */
  function growAtFocus() {
    // Only keyboard focus. A mouse click also focuses an item, but then the
    // pointer is already doing the growing.
    const focused = dock.current?.querySelector<HTMLElement>(
      "[data-dock-control]:focus-visible",
    );
    const part = focused?.closest<HTMLElement>("[data-dock-part]");
    if (!part) return false;
    if (vertical) growAt(part.offsetTop + part.offsetHeight / 2);
    else growAt(part.offsetLeft + part.offsetWidth / 2);
    return true;
  }

  /** Back to normal size, unless an item has keyboard focus. */
  function rest() {
    if (!growAtFocus()) positions.set(AT_REST);
  }

  const touch = useDockTouch(dock, vertical, { growAt, rest });

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event);
    touch.onPointerMove(event);
    if (event.pointerType !== "mouse") return;
    // The maths measures icons from the dock's start edge, so the pointer must
    // be measured from there too. `clientX` counts from the window's edge, so
    // we subtract where the dock starts.
    const box = event.currentTarget.getBoundingClientRect();
    growAt(vertical ? event.clientY - box.top : event.clientX - box.left);
  }

  function handleFocus(event: FocusEvent<HTMLDivElement>) {
    onFocus?.(event);
    keys.onFocus(event);
    wake();
    growAtFocus();
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    onBlur?.(event);
    // Only when focus leaves the dock, not when it moves between items.
    if (!event.currentTarget.contains(event.relatedTarget)) {
      positions.set(AT_REST);
    }
  }

  return (
    <DockContext.Provider value={{ positions, side }}>
      <div
        role="toolbar"
        {...props}
        ref={(element) => {
          dock.current = element;
          setRef(ref, element);
        }}
        aria-orientation={vertical ? "vertical" : "horizontal"}
        data-side={side}
        data-quiet={quiet || undefined}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          wake();
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          rest();
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          touch.onPointerDown(event);
        }}
        // The page started to scroll, so the finger isn't choosing an item.
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          touch.letGo();
        }}
        onTouchEnd={(event) => {
          onTouchEnd?.(event);
          touch.onTouchEnd(event);
        }}
        onContextMenu={(event) => {
          onContextMenu?.(event);
          touch.keepHold(event);
        }}
        onDragStart={(event) => {
          onDragStart?.(event);
          touch.keepHold(event);
        }}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          keys.onKeyDown(event);
        }}
        className={cn(
          // Keep `relative`: the maths measures items from the dock's edge.
          "group/dock relative inline-flex gap-2 p-2",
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
