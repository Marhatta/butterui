"use client";

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  useContext,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from "react";
import { cn } from "@/lib/utils";
import { FollowTailContext } from "./follow-tail-context";

export type FollowTailContentProps = ComponentPropsWithoutRef<"div">;

/**
 * Holds the rows. Each direct child counts as one row, unless it has
 * `data-skip-count`.
 *
 * `role="log"` makes screen readers read new rows, but not each word added to
 * a row. Pass `aria-live="off"` when rows arrive too fast to listen to.
 */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const FollowTailContent = forwardRef<
  HTMLDivElement | null,
  FollowTailContentProps
>(function FollowTailContent({ className, ...props }, ref) {
  const { setContent } = useContext(FollowTailContext);
  const content = useRef<HTMLDivElement>(null);
  // The app's `ref` gets the same element.
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(
    ref,
    () => content.current,
    [],
  );

  useLayoutEffect(() => {
    setContent(content.current);
    return () => setContent(null);
  }, [setContent]);

  return (
    <div
      role="log"
      {...props}
      ref={content}
      className={cn(
        // Keep `relative`: rows are measured from the top of this element.
        "wrap-break-word relative",
        // The space for the "New" line.
        "*:data-first-new:mt-8",
        className,
      )}
    />
  );
});
