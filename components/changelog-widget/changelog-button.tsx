"use client";

import { SparklesIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
} from "react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { cn } from "@/lib/utils";
import { ChangelogDot } from "./changelog-dot";
import { focusStyles, pressStyles } from "./changelog-styles";

export type ChangelogButtonProps = ComponentPropsWithoutRef<"button"> & {
  newCount: number;
  icon?: ReactNode;
  dot?: ReactNode;
};

/** The button that opens the panel, with a dot while something is new. */
export const ChangelogButton = forwardRef<
  HTMLButtonElement,
  ChangelogButtonProps
>(function ChangelogButton(
  { newCount, icon = <SparklesIcon />, dot, className, children, ...props },
  ref,
) {
  const reducedMotion = useReducedMotion();

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      {...props}
      ref={ref}
      className={cn(
        "group/changelog inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 font-medium text-butterui-muted text-sm",
        "hover:text-butterui-foreground aria-expanded:text-butterui-foreground",
        pressStyles,
        "transition-[scale,color]",
        focusStyles,
        className,
      )}
    >
      {/* The icon tilts and grows when people point at the button. */}
      {icon && (
        <span
          aria-hidden
          className={cn(
            // An icon with a size class of its own, such as `size-5`, keeps it.
            "grid place-items-center [&_svg:not([class*='size-'])]:size-4",
            "transition-[rotate,scale,color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
            "group-hover/changelog:text-butterui-accent group-aria-expanded/changelog:text-butterui-accent",
            "motion-safe:group-hover/changelog:rotate-15 motion-safe:group-hover/changelog:scale-115",
          )}
        >
          {icon}
        </span>
      )}
      {children ?? "What's new"}
      {newCount > 0 && <span className="sr-only">, {newCount} new</span>}
      <AnimatePresence initial={false}>
        {newCount > 0 && (
          <motion.span
            aria-hidden
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={reducedMotion ? reducedMotionFallback : butterSpring}
            className="-ms-0.5"
          >
            {dot ?? <ChangelogDot />}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
});
