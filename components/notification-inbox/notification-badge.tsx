import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cn } from "@/lib/utils";

export type NotificationBadgeProps = ComponentPropsWithoutRef<"span">;

/**
 * The count on the bell. Pass it to the inbox's `badge` prop when you want to
 * style it or show other text. With nothing inside, it's a small dot.
 */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const NotificationBadge = forwardRef<
  HTMLSpanElement,
  NotificationBadgeProps
>(function NotificationBadge({ className, ...props }, ref) {
  return (
    <span
      ref={ref}
      {...props}
      className={cn(
        "flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 empty:size-2.5 empty:min-w-0 empty:p-0",
        "font-semibold text-xs tabular-nums leading-none",
        "bg-butterui-primary text-butterui-primary-foreground",
        // A ring in the page's color keeps it apart from the bell.
        "ring-2 ring-butterui-background forced-colors:border",
        className,
      )}
    />
  );
});
