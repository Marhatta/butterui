"use client";

import type { MouseEvent, PointerEvent } from "react";
import { safeHref } from "@/components/butterui/safe-href";
import { NotificationEmpty } from "./notification-empty";
import { NotificationError } from "./notification-error";
import { focusPanel } from "./notification-focus";
import { NotificationHeader } from "./notification-header";
import type { NotificationInboxOwnProps } from "./notification-inbox";
import { NotificationList } from "./notification-list";
import { NotificationSkeleton } from "./notification-skeleton";
import type {
  InboxNotification,
  InboxStatus,
  LoadMoreStatus,
} from "./notification-types";
import { NotificationUndo } from "./notification-undo";
import { useInboxActions } from "./use-inbox-actions";
import { useInboxFilter } from "./use-inbox-filter";
import { useInboxUndo } from "./use-inbox-undo";

export type NotificationContentProps = Omit<
  NotificationInboxOwnProps,
  "unreadCount" | "badge" | "open" | "defaultOpen" | "onOpenChange"
> & {
  status: InboxStatus;
  loadMoreStatus: LoadMoreStatus;
  unreadCount: number;
  titleId: string;
  onClose: () => void;
  isSheet: boolean;
  startDrag?: (event: PointerEvent) => void;
};

/** Everything inside the panel. It starts fresh each time the panel opens. */
export function NotificationContent({
  notifications,
  status,
  unreadCount,
  titleId,
  onReadChange,
  onRemovedChange,
  onNotificationClick,
  onRetry,
  onLoadMore,
  loadMoreStatus,
  footer,
  onClose,
  isSheet,
  startDrag,
}: NotificationContentProps) {
  const { undo, setUndo, hoverProps } = useInboxUndo();
  const { filter, shownNotifications, changeFilter, keepShowing } =
    useInboxFilter(notifications);
  const { changeRead, readAll, remove, undoChange } = useInboxActions({
    notifications,
    unreadCount,
    onReadChange,
    onRemovedChange,
    setUndo,
    onRead: keepShowing,
  });

  function readOne(id: string, read: boolean) {
    // People can still bring back the rows they removed just before.
    setUndo((previousUndo) =>
      previousUndo?.action === "removed" ? previousUndo : null,
    );
    changeRead([id], read);
  }

  function handlePress(
    notification: InboxNotification,
    event: MouseEvent<HTMLElement>,
  ) {
    if (!notification.read) changeRead([notification.id], true);
    // Your app may send people to the address itself, so it only gets a safe one.
    const href = safeHref(notification.href);
    onNotificationClick?.({ ...notification, href }, event);

    const hasDestination = href || onNotificationClick;
    if (hasDestination && !opensNewTab(event)) onClose();
  }

  // A link in the footer goes somewhere too.
  function handleFooterClick(event: MouseEvent<HTMLElement>) {
    const isLink = (event.target as Element).closest("a");
    if (isLink && !opensNewTab(event)) onClose();
  }

  // An error or a refresh never hides rows that are already there.
  const isLoaded = notifications.length > 0 || status === "success";
  const hasRows = shownNotifications.length > 0;

  return (
    <>
      <NotificationHeader
        titleId={titleId}
        unreadCount={unreadCount}
        filter={filter}
        onFilterChange={changeFilter}
        onReadAll={readAll}
        isSheet={isSheet}
        startDrag={startDrag}
        onClose={onClose}
      />
      <div className="relative flex min-h-0 flex-1 flex-col">
        {status === "error" && (
          <NotificationError isCompact={isLoaded} onRetry={onRetry} />
        )}
        {status === "pending" && !isLoaded && <NotificationSkeleton />}
        {isLoaded && !hasRows && (
          <NotificationEmpty
            filter={filter}
            onLoadMore={onLoadMore}
            loadMoreStatus={loadMoreStatus}
          />
        )}
        {isLoaded && hasRows && (
          <NotificationList
            // A new list for each filter, so it starts at the top.
            key={filter}
            notifications={shownNotifications}
            onPress={handlePress}
            onReadChange={readOne}
            onRemove={onRemovedChange && remove}
            onLoadMore={onLoadMore}
            loadMoreStatus={loadMoreStatus}
          />
        )}
        <NotificationUndo
          undo={undo}
          hoverProps={hoverProps}
          onUndo={(event) => {
            // Undo goes away with the bar.
            focusPanel(event.currentTarget);
            if (undo) undoChange(undo);
          }}
        />
      </div>
      {footer && (
        // biome-ignore lint/a11y/noStaticElementInteractions: the link inside is what people press.
        // biome-ignore lint/a11y/useKeyWithClickEvents: Enter on a link is a click too.
        <div
          onClick={handleFooterClick}
          className="flex min-h-12 shrink-0 items-center justify-center gap-4 border-butterui-border border-t px-4 text-sm"
        >
          {footer}
        </div>
      )}
    </>
  );
}

const opensNewTab = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey;
