import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export type GhostHintProps = ComponentPropsWithoutRef<"kbd">;

/** The small key after the faint words. It says "Tab", or "Tap" on touch screens. */
export function GhostHint({ className, children, ...props }: GhostHintProps) {
  return (
    <kbd
      {...props}
      className={cn(
        "ms-2 inline-block shrink-0 rounded px-1 py-0.5 align-middle",
        "border border-butterui-muted/50 bg-butterui-raised text-butterui-muted",
        "font-sans text-[0.6875rem] leading-none tracking-normal",
        "forced-colors:border-[GrayText] forced-colors:bg-[Canvas] forced-colors:text-[GrayText]",
        className,
      )}
    >
      {children ?? (
        <>
          <span className="pointer-coarse:hidden">Tab</span>
          <span className="hidden pointer-coarse:inline">Tap</span>
        </>
      )}
    </kbd>
  );
}
