"use client";

import { motion, useTransform } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  type ForwardedRef,
  forwardRef,
  type ReactElement,
  type ReactNode,
  useContext,
  useRef,
} from "react";
import { cn } from "@/lib/utils";
import { DockBadge } from "./dock-badge";
import { DockContext } from "./dock-context";
import { isVertical, SIDES } from "./dock-sides";
import { useDockPart } from "./use-dock-part";

// Motion uses these four names for its own events.
type MotionNames = "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd";

type DockItemOwnProps = {
  /** The item's name. It shows beside the item on hover, on focus and under a finger, and screen readers read it. */
  label: string;
  /** Any icon, such as one from lucide-react. */
  icon: ReactNode;
  /** Shows a short bar beside the item, for an app that is open or the page you are on. Screen readers hear it as the current page on a link, and as "open" on a button. */
  active?: boolean;
  /** A small count or word on the item's corner, such as unread messages. Screen readers read it after the label. A number or text gets the default badge. To style it, pass a `DockBadge`. */
  badge?: number | string | ReactElement | false | null;
};

type DockButtonProps = DockItemOwnProps &
  Omit<ComponentPropsWithoutRef<"button">, "children" | MotionNames> & {
    href?: undefined;
  };

type DockLinkProps = DockItemOwnProps &
  Omit<ComponentPropsWithoutRef<"a">, "children" | MotionNames> & {
    /** Makes the item a link. */
    href: string;
  };

export type DockItemProps = DockButtonProps | DockLinkProps;

/** One icon in the dock. A button, or a link when you pass `href`. */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const DockItem = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  DockItemProps
>(function DockItem(
  { label, icon, active, badge, className, style, ...props },
  ref,
) {
  const wrapper = useRef<HTMLDivElement | null>(null);
  const { positions, side } = useContext(DockContext);
  const { scale, shift } = useDockPart(wrapper, positions);
  const vertical = isVertical(side);
  const hasBadge = badge != null && badge !== false;
  const { growDirection } = SIDES[side];
  // People who can't see the bar hear "open". Not on a link, which is the
  // current page, or when the app already says a state of its own.
  const saysOpen =
    active &&
    props.href === undefined &&
    props["aria-current"] === undefined &&
    props["aria-pressed"] === undefined &&
    props["aria-expanded"] === undefined;

  // Moves the name out as the icon grows, so they never overlap. The icon grows
  // away from the screen edge, so its far side moves by its full growth:
  // (scale - 1) x its height. `growDirection` is +1 or -1.
  const labelShift = useTransform(scale, (currentScale) => {
    const thickness = vertical
      ? wrapper.current?.offsetWidth
      : wrapper.current?.offsetHeight;
    return growDirection * (currentScale - 1) * (thickness ?? 0);
  });
  const alongDock = vertical ? { y: shift } : { x: shift };
  const acrossDock = vertical ? { x: labelShift } : { y: labelShift };

  const controlProps = {
    "data-dock-control": "",
    // A link to the page you're on is the current page.
    "aria-current":
      props["aria-current"] ??
      (active && props.href !== undefined ? "page" : undefined),
    style: { ...style, ...alongDock, scale },
    className: cn(itemStyles, SIDES[side].item, className),
    children: (
      <>
        {icon}
        <span className="sr-only">
          {label}
          {saysOpen && ", open"}
          {hasBadge && ", "}
        </span>
        {hasBadge &&
          // A number or text goes inside a `DockBadge`. An element, such as
          // your own `DockBadge`, is used as it is. We don't check whether it
          // is a `DockBadge`: an element sent from a server component arrives
          // unopened, so that check would fail and wrap it in a second badge.
          (typeof badge === "object" ? badge : <DockBadge>{badge}</DockBadge>)}
      </>
    ),
  } as const;

  return (
    // This wrapper never moves or grows, so the maths can measure the item at
    // its normal size. The name and bar sit here too, so they slide with the
    // icon but don't grow with it.
    <div ref={wrapper} data-dock-part="item" className="group/item relative">
      <motion.span
        aria-hidden
        style={{ ...alongDock, ...acrossDock }}
        className={cn(labelStyles, SIDES[side].label)}
      >
        {label}
      </motion.span>

      {props.href === undefined ? (
        <motion.button
          type="button"
          {...props}
          {...controlProps}
          // One ref, two possible elements. TypeScript can't tie the ref's
          // type to the `href` check, so it's narrowed here by hand.
          ref={ref as ForwardedRef<HTMLButtonElement>}
        />
      ) : (
        <motion.a
          {...props}
          {...controlProps}
          ref={ref as ForwardedRef<HTMLAnchorElement>}
        />
      )}

      {active && (
        <motion.span
          aria-hidden
          style={alongDock}
          className={cn(barStyles, SIDES[side].bar)}
        />
      )}
    </div>
  );
});

const itemStyles = cn(
  // A 44px square that grows away from the screen edge.
  "relative flex size-11 cursor-pointer items-center justify-center",
  "rounded-[calc(var(--butterui-radius)*1.5)] bg-butterui-raised text-butterui-foreground",
  "[&_svg:not([class*='size-'])]:size-5",
  "shadow-[inset_0_1px_0_color-mix(in_oklab,white_12%,transparent),0_0_0_1px_var(--butterui-border)]",
  "hover:bg-[color-mix(in_oklab,var(--butterui-foreground)_8%,var(--butterui-raised))]",
  // Under a finger. It works with any color, and shows with Reduce Motion too.
  "group-data-held/item:brightness-90",
  "focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
  // High contrast mode drops shadows, so it needs a border.
  "forced-colors:border",
);

const labelStyles = cn(
  "pointer-events-none absolute whitespace-nowrap",
  // While it shows, the pointer can move onto it and it stays. The invisible
  // `before` box bridges the gap between the icon and the label.
  "group-hover/item:pointer-events-auto before:absolute before:-inset-2.5",
  "rounded-(--butterui-radius) bg-butterui-foreground px-2 py-1 font-medium text-butterui-background text-xs",
  // Shows on hover, under a finger and on keyboard focus. Escape hides it.
  "opacity-0 transition-opacity duration-150 motion-reduce:transition-none",
  "group-hover/item:opacity-100 group-data-held/item:opacity-100",
  "group-has-[:focus-visible]/item:opacity-100",
  "group-data-[quiet]/dock:opacity-0",
  "forced-colors:border",
);

// `accent` is the darker gold, so the thin bar stays visible (3:1 contrast).
const barStyles =
  "pointer-events-none absolute rounded-full bg-butterui-accent forced-colors:bg-[CanvasText]";
