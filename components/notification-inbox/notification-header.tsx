import { XIcon } from "lucide-react";
import type { PointerEvent } from "react";
import { cn } from "@/lib/utils";
import { type InboxFilter, NotificationFilter } from "./notification-filter";
import { focusStyles, pressStyles } from "./notification-styles";

export type NotificationHeaderProps = {
  titleId: string;
  unreadCount: number;
  filter: InboxFilter;
  onFilterChange: (filter: InboxFilter) => void;
  onReadAll: () => void;
  /** On a phone: the handle, the close button and pulling down to close. */
  isSheet: boolean;
  startDrag?: (event: PointerEvent) => void;
  onClose: () => void;
};

/** The title, the filter and "Mark all as read". */
export function NotificationHeader({
  titleId,
  unreadCount,
  filter,
  onFilterChange,
  onReadAll,
  isSheet,
  startDrag,
  onClose,
}: NotificationHeaderProps) {
  const isAllRead = unreadCount === 0;

  return (
    <div
      onPointerDown={startDrag}
      className={cn(
        "flex shrink-0 flex-col gap-1 border-butterui-border border-b px-4 pt-4 pb-3",
        // `touch-none`: a pull on the header moves the sheet, not the page.
        isSheet && "touch-none select-none pt-2",
      )}
    >
      {isSheet && (
        <span
          aria-hidden
          className="mx-auto h-1 w-9 rounded-full bg-butterui-muted/40"
        />
      )}
      <div className="flex min-h-8 items-center justify-between">
        <h2 id={titleId} className="font-semibold text-base">
          Notifications
        </h2>
        {isSheet && (
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className={cn(
              "-me-3 flex size-11 cursor-pointer items-center justify-center rounded-full text-butterui-muted",
              pressStyles,
              focusStyles,
            )}
          >
            <XIcon aria-hidden className="size-5" />
          </button>
        )}
      </div>
      <div className="-ms-1 flex items-center justify-between gap-2">
        <NotificationFilter
          value={filter}
          unreadCount={unreadCount}
          onChange={onFilterChange}
        />
        <button
          type="button"
          // Not `disabled`, which would drop the focus of someone who just pressed it.
          aria-disabled={isAllRead}
          onClick={() => {
            if (!isAllRead) onReadAll();
          }}
          className={cn(
            "relative h-8 cursor-pointer whitespace-nowrap rounded-md px-1 font-medium text-butterui-accent text-sm hover:underline hover:underline-offset-4",
            "aria-disabled:cursor-default aria-disabled:text-butterui-muted aria-disabled:no-underline aria-disabled:opacity-60",
            // Makes the tap area 44px tall.
            "after:absolute after:inset-x-0 after:-inset-y-1.5",
            !isAllRead && pressStyles,
            focusStyles,
          )}
        >
          Mark all as read
        </button>
      </div>
    </div>
  );
}
