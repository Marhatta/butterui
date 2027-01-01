import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cn } from "@/lib/utils";

export type ChangelogDotProps = ComponentPropsWithoutRef<"span">;

/**
 * The dot that says something is new. Pass your own to the widget's `dot` prop
 * to restyle it, or edit this file to change it everywhere.
 */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const ChangelogDot = forwardRef<HTMLSpanElement, ChangelogDotProps>(
  function ChangelogDot({ className, ...props }, ref) {
    return (
      <span
        ref={ref}
        {...props}
        className={cn(
          "block size-2 rounded-full bg-butterui-accent-fill forced-colors:bg-[Highlight]",
          className,
        )}
      />
    );
  },
);
