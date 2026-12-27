import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cn } from "@/lib/utils";

export type DockBadgeProps = ComponentPropsWithoutRef<"span">;

/**
 * A small count or word on a dock item's corner. Pass it to `DockItem`'s
 * `badge` prop when you want to style it, such as with `className`, or put
 * more than text in it. For a plain badge, `badge={3}` is enough.
 */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const DockBadge = forwardRef<HTMLSpanElement, DockBadgeProps>(
  function DockBadge({ className, ...props }, ref) {
    return <span ref={ref} {...props} className={cn(badgeStyles, className)} />;
  },
);

const badgeStyles = cn(
  "pointer-events-none absolute -end-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center",
  "rounded-full px-1 font-semibold text-[11px] tabular-nums leading-none",
  // Red by default. `className` changes one badge. To change every badge,
  // edit these two classes.
  "bg-butterui-danger text-butterui-surface",
  // A ring in the dock's color keeps it apart from the icon behind it.
  "shadow-[0_0_0_2px_var(--butterui-surface)] forced-colors:border",
);
