import { useId } from "react";
import { cn } from "@/lib/utils";
import { focusStyles, pressStyles } from "./notification-styles";

export type NotificationRowControlsProps = {
  /** The id of the row's title, so each button says which row it's for. */
  titleId: string;
  read: boolean;
  onReadChange: (read: boolean) => void;
  onRemove?: () => void;
};

/**
 * "Mark as read" and "Remove", in words, on the same line as the time. With a
 * mouse they show on hover. With a touch screen they're always there, also on a
 * laptop that has both, so nobody taps a button they can't see.
 */
export function NotificationRowControls({
  titleId,
  read,
  onReadChange,
  onRemove,
}: NotificationRowControlsProps) {
  const id = useId();

  return (
    <div
      className={cn(
        // `z-10`: above the press area of the row.
        "relative z-10 ms-auto -me-2 flex",
        // Only faded out, so the row never changes size.
        "pointer-fine:opacity-0 pointer-fine:focus-within:opacity-100 pointer-fine:group-hover/row:opacity-100 any-pointer-coarse:opacity-100",
      )}
    >
      <button
        type="button"
        id={`${id}read`}
        aria-labelledby={`${id}read ${titleId}`}
        onClick={() => onReadChange(!read)}
        className={controlStyles}
      >
        {read ? "Mark as unread" : "Mark as read"}
      </button>
      {onRemove && (
        <button
          type="button"
          id={`${id}remove`}
          aria-labelledby={`${id}remove ${titleId}`}
          onClick={onRemove}
          className={controlStyles}
        >
          Remove
        </button>
      )}
    </div>
  );
}

const controlStyles = cn(
  "h-7 cursor-pointer whitespace-nowrap rounded-md px-2 font-medium text-xs pointer-coarse:h-11",
  "text-butterui-muted hover:bg-butterui-foreground/7 hover:text-butterui-foreground",
  pressStyles,
  focusStyles,
  // Inside the button, because the row cuts off what's outside it.
  "focus-visible:-outline-offset-2",
);
