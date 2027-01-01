import type { PointerEvent } from "react";
import { PanelHeader } from "@/components/butterui/panel-header";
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
    <PanelHeader
      title="Notifications"
      titleId={titleId}
      isSheet={isSheet}
      startDrag={startDrag}
      onClose={onClose}
    >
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
    </PanelHeader>
  );
}
