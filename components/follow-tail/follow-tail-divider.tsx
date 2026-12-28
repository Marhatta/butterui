import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cn } from "@/lib/utils";

export type FollowTailDividerProps = ComponentPropsWithoutRef<"div">;

/**
 * The line above the first new row. Pass children to use your own word.
 *
 * It's hidden from screen readers, which read new rows as they arrive.
 */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const FollowTailDivider = forwardRef<
  HTMLDivElement,
  FollowTailDividerProps
>(function FollowTailDivider({ className, children, ...props }, ref) {
  return (
    <div
      aria-hidden
      {...props}
      ref={ref}
      className={cn(
        "flex items-center gap-2 px-4 font-sans font-semibold text-butterui-accent text-xs leading-4",
        // A border, because high contrast mode removes background colors.
        "before:flex-1 before:border-butterui-accent-fill before:border-t",
        className,
      )}
    >
      {children ?? "New"}
    </div>
  );
});
