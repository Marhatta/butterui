import { cn } from "@/lib/utils";
import { focusStyles, pressStyles } from "./changelog-styles";

export type ChangelogErrorProps = {
  /** Keeps it to one line, above entries that are already there. */
  isCompact: boolean;
  onRetry?: () => void;
};

/** Says that loading the entries failed. */
export function ChangelogError({ isCompact, onRetry }: ChangelogErrorProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex shrink-0 items-center gap-3 px-4 text-butterui-danger text-sm",
        isCompact
          ? "justify-between border-butterui-border border-b py-1"
          : "flex-col py-10 text-center",
      )}
    >
      Couldn't load the updates.
      {onRetry && (
        <button
          type="button"
          onClick={(event) => {
            // This button goes away, so the panel takes the focus. Otherwise
            // it would leave the panel.
            event.currentTarget
              .closest<HTMLElement>("dialog > [tabindex='-1']")
              ?.focus({ preventScroll: true });
            onRetry();
          }}
          className={cn(
            "min-h-11 cursor-pointer rounded-lg border border-butterui-border px-4 font-medium text-butterui-foreground hover:bg-butterui-raised",
            pressStyles,
            focusStyles,
          )}
        >
          Retry
        </button>
      )}
    </div>
  );
}
