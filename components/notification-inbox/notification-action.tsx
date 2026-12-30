import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cn } from "@/lib/utils";
import { focusStyles, pressStyles } from "./notification-styles";

export type NotificationActionProps = ComponentPropsWithoutRef<"button"> & {
  /** Fills the button with your main color. Use it for one button in a row. */
  primary?: boolean;
};

/** A small button inside a row, such as Accept or Decline. */
export const NotificationAction = forwardRef<
  HTMLButtonElement,
  NotificationActionProps
>(function NotificationAction({ primary = false, className, ...props }, ref) {
  return (
    <button
      type="button"
      {...props}
      ref={ref}
      className={cn(
        "relative h-8 cursor-pointer rounded-(--butterui-radius) border px-3 font-medium text-sm",
        "disabled:cursor-default disabled:opacity-60",
        primary
          ? "border-transparent bg-butterui-primary text-butterui-primary-foreground hover:bg-[color-mix(in_oklab,var(--butterui-primary),white_12%)]"
          : "border-butterui-muted/50 bg-butterui-surface text-butterui-foreground hover:bg-butterui-raised",
        // Makes the tap area 44px tall.
        "after:absolute after:inset-x-0 after:-inset-y-1.75",
        pressStyles,
        focusStyles,
        className,
      )}
    />
  );
});
