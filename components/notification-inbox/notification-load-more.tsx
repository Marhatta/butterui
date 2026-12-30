import { LoaderCircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { focusStyles, pressStyles } from "./notification-styles";
import type { LoadMoreStatus } from "./notification-types";

const WORDS: Record<LoadMoreStatus, string> = {
  idle: "Load older",
  pending: "Loading…",
  error: "Couldn't load older ones. Try again",
};

/** The button at the end of the list. */
export function NotificationLoadMore({
  status,
  onLoadMore,
}: {
  status: LoadMoreStatus;
  onLoadMore: () => void;
}) {
  const busy = status === "pending";

  return (
    // A status area, so screen readers hear the new words.
    <div role="status" className="my-2 flex shrink-0 justify-center">
      <button
        type="button"
        // Not `disabled`, so the button keeps focus while it loads.
        aria-disabled={busy}
        onClick={() => {
          if (!busy) onLoadMore();
        }}
        className={cn(
          "flex min-h-11 cursor-pointer items-center gap-2 rounded-(--butterui-radius) px-4 font-medium text-sm",
          "text-butterui-muted hover:text-butterui-foreground aria-disabled:cursor-default",
          status === "error" && "text-butterui-danger",
          !busy && pressStyles,
          focusStyles,
        )}
      >
        {busy && (
          <LoaderCircleIcon
            aria-hidden
            className="size-4 animate-spin motion-reduce:animate-none"
          />
        )}
        {WORDS[status]}
      </button>
    </div>
  );
}
