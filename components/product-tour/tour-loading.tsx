import { LoaderCircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TourStep } from "./tour-types";

/** Turns while the tour or your app is busy. With reduced motion it fades in and out. */
export function TourSpinner({ className }: { className?: string }) {
  return (
    <LoaderCircleIcon
      aria-hidden="true"
      className={cn(
        "size-4 shrink-0 animate-spin motion-reduce:animate-pulse",
        className,
      )}
    />
  );
}

/** Shows while the first step is loading, because there's no earlier card to keep. */
export const LOADING_STEP: TourStep = {
  id: "butterui-loading",
  title: (
    <span className="flex items-center gap-2">
      <TourSpinner className="text-butterui-accent" />
      Loading…
    </span>
  ),
};

/**
 * Says that the next step is loading. Next and Back have their own spinner, so
 * people only see this line on a step with your own buttons.
 */
export function TourLoading({ isShown }: { isShown: boolean }) {
  if (!isShown) return <span className="sr-only">Loading…</span>;

  return (
    <p className="mt-3 flex items-center gap-1.5 font-medium text-butterui-accent text-sm">
      <TourSpinner />
      Loading…
    </p>
  );
}
