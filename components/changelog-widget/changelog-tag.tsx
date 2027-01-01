import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cn } from "@/lib/utils";

export type ChangelogTagProps = ComponentPropsWithoutRef<"span">;

/**
 * The small label beside an entry's date. Text in `tag` gets this look by
 * itself. Pass a `ChangelogTag` to give one its own color.
 */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const ChangelogTag = forwardRef<HTMLSpanElement, ChangelogTagProps>(
  function ChangelogTag({ className, ...props }, ref) {
    return (
      <span
        ref={ref}
        {...props}
        className={cn(
          // The dot, the border and the fill all follow the text color, so one
          // class such as `text-blue-700` changes the whole tag.
          "inline-flex items-center gap-1.5 rounded-full border border-current/20 bg-current/5 px-2 py-0.5 font-medium text-butterui-muted text-xs leading-4",
          "before:size-1.5 before:rounded-full before:bg-current before:content-['']",
          className,
        )}
      />
    );
  },
);
