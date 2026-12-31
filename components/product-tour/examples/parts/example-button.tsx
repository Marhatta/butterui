import { CompassIcon } from "lucide-react";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

/** A plain button in the example apps. Not part of the component. */
export function ExampleButton({
  primary = false,
  className,
  ...props
}: ComponentPropsWithoutRef<"button"> & { primary?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-(--butterui-radius) px-3 font-medium transition-[scale] duration-150 focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2 active:scale-96 aria-disabled:cursor-default motion-reduce:transition-none pointer-coarse:h-11 [&_svg]:size-4",
        primary
          ? "bg-butterui-primary text-butterui-primary-foreground"
          : "border border-butterui-muted/40 bg-butterui-surface hover:bg-butterui-raised aria-pressed:border-butterui-ring aria-pressed:bg-butterui-raised",
        className,
      )}
    />
  );
}

/** Starts the tour. Only the icon and "Tour" where there's little room. */
export function TourStart({ onClick }: { onClick: () => void }) {
  return (
    <ExampleButton onClick={onClick}>
      <CompassIcon aria-hidden="true" />
      <span>
        <span className="hidden @md:inline">Take the </span>
        <span className="inline-block first-letter:uppercase @md:first-letter:lowercase">
          tour
        </span>
      </span>
    </ExampleButton>
  );
}

/** A text field or a list in the example apps. */
export const FIELD =
  "h-10 w-full rounded-(--butterui-radius) border border-butterui-muted/50 bg-butterui-surface px-3 text-butterui-foreground placeholder:text-butterui-muted focus-visible:outline-2 focus-visible:outline-butterui-ring pointer-coarse:h-11 pointer-coarse:text-base";
