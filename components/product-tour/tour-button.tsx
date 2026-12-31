import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cn } from "@/lib/utils";

/** Every button gets a little smaller while it's pressed. */
const pressStyles =
  "transition-[scale] duration-150 active:scale-96 motion-reduce:transition-none motion-reduce:active:scale-100 motion-reduce:active:opacity-70";

const focusStyles =
  "focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2";

export type TourButtonProps = ComponentPropsWithoutRef<"button"> & {
  /** Fills the button with your main color. Use it for one button in a step. */
  primary?: boolean;
};

/** A button in the card. The tour's own Back and Next use it too. */
export const TourButton = forwardRef<HTMLButtonElement, TourButtonProps>(
  function TourButton({ primary = false, className, ...props }, ref) {
    return (
      <button
        type="button"
        {...props}
        ref={ref}
        // The tour gives focus to this one when a step opens.
        data-tour-primary={primary || undefined}
        className={cn(
          "relative flex h-9 cursor-pointer items-center justify-center rounded-(--butterui-radius) px-4 font-medium text-sm",
          "aria-disabled:cursor-default aria-disabled:opacity-50",
          primary
            ? "bg-butterui-primary text-butterui-primary-foreground hover:not-aria-disabled:bg-[color-mix(in_oklab,var(--butterui-primary),white_12%)]"
            : "text-butterui-foreground hover:bg-butterui-raised",
          // Makes the tap area 44px tall.
          "after:absolute after:inset-x-0 after:-inset-y-1",
          pressStyles,
          focusStyles,
          className,
        )}
      />
    );
  },
);
