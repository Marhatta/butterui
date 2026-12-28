"use client";

import { ArrowDownIcon } from "lucide-react";
import { type ComponentPropsWithoutRef, forwardRef, useContext } from "react";
import { cn } from "@/lib/utils";
import { FollowTailContext } from "./follow-tail-context";

export type FollowTailPillProps = ComponentPropsWithoutRef<"button">;

/**
 * The button that goes back to the end. It's an arrow, and says how many rows
 * are new once some arrive, and how many of those are important. Pass children to use your own words.
 */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const FollowTailPill = forwardRef<
  HTMLButtonElement,
  FollowTailPillProps
>(function FollowTailPill({ className, children, onClick, ...props }, ref) {
  const { newRows, hasNew, importantRows, importantWord, goal, jump } =
    useContext(FollowTailContext);

  const count = newRows > 99 ? "99+" : newRows;
  const news = newRows > 0 ? `${count} new` : hasNew && "New content";
  const important = `${importantRows} ${importantWord}${importantRows > 1 ? "s" : ""}`;
  const words =
    children ?? (importantRows > 0 ? `${news}, ${important}` : news);
  const place = {
    important: importantWord,
    divider: "first new one",
    end: "latest",
  }[goal];

  return (
    <button
      type="button"
      {...props}
      ref={ref}
      data-new={hasNew || undefined}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) jump();
      }}
      className={cn(
        "relative flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-2.5",
        "whitespace-nowrap font-medium font-sans text-sm tabular-nums shadow-md",
        "border-butterui-border bg-butterui-surface text-butterui-foreground hover:bg-butterui-raised",
        "data-new:bg-butterui-primary data-new:text-butterui-primary-foreground",
        "data-new:hover:bg-[color-mix(in_oklab,var(--butterui-primary),white_12%)]",
        // In CSS, because Motion's `whileTap` would add a second Tab stop.
        "transition-[scale] duration-150 active:scale-96 motion-reduce:transition-none motion-reduce:active:scale-100",
        "focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2",
        // Makes the tap area 44px without making the button look bigger.
        "after:absolute after:-inset-1.5",
        className,
      )}
    >
      <ArrowDownIcon aria-hidden className="size-4 shrink-0" />
      {words}
      <span className="sr-only">
        {words ? `, jump to ${place}` : "Jump to latest"}
      </span>
    </button>
  );
});
