"use client";

import { CheckIcon } from "lucide-react";
import { type MouseEvent, type PointerEvent, useState } from "react";
import { NotificationError } from "./notification-error";
import type { InboxFilter } from "./notification-filter";
import { focusPanel } from "./notification-focus";
import { NotificationHeader } from "./notification-header";
import type { NotificationInboxOwnProps } from "./notification-inbox";
import { NotificationList } from "./notification-list";
import { NotificationLoadMore } from "./notification-load-more";
import { NotificationMessage } from "./notification-message";
import { NotificationSkeleton } from "./notification-skeleton";
import type {
  InboxNotification,
  InboxStatus,
  LoadMoreStatus,
} from "./notification-types";
import { NotificationUndo } from "./notification-undo";
import { type InboxUndo, useInboxUndo } from "./use-inbox-undo";

export type NotificationContentProps = Omit<
  NotificationInboxOwnProps,
  "unreadCount" | "badge" | "open" | "defaultOpen" | "onOpenChange"
> & {
  status: InboxStatus;
  loadMoreStatus: LoadMoreStatus;
  unread: number;
  titleId: string;
  onClose: () => void;
  isSheet: boolean;
  startDrag?: (event: PointerEvent) => void;
};

/** Everything inside the panel. It starts fresh each time the panel opens. */
export function NotificationContent({
  notifications,
  status,
  unread,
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
  const [filter, setFilter] = useState<InboxFilter>("all");
  const { undo, setUndo, hold } = useInboxUndo();
  // Rows read while "Unread" is showing stay until people leave it. Otherwise
  // a row would go away under their finger.
  const [justRead, setJustRead] = useState<string[]>([]);

  const shown =
    filter === "all"
      ? notifications
      : notifications.filter(({ id, read }) => !read || justRead.includes(id));

  function changeRead(ids: string[], read: boolean, all: boolean) {
    if (read) setJustRead((before) => [...before, ...ids]);
    onReadChange(ids, read, { all });
  }

  function readOne(id: string, read: boolean) {
    // People can still bring back the rows they removed just before.
    setUndo((before) => (before?.action === "removed" ? before : null));
    changeRead([id], read, false);
  }

  function readAll() {
    const ids = notifications.filter(({ read }) => !read).map(({ id }) => id);
    changeRead(ids, true, true);
    setUndo({ action: "read", ids, text: `${unread} marked as read` });
  }

  function remove(id: string) {
    onRemovedChange?.([id], true);
    // Rows removed one after the other come back together.
    setUndo((before) => {
      const ids = before?.action === "removed" ? [...before.ids, id] : [id];
      const text =
        ids.length === 1
          ? "Notification removed"
          : `${ids.length} notifications removed`;
      return { action: "removed", ids, text };
    });
  }

  function takeBack({ action, ids }: InboxUndo) {
    if (action === "removed") onRemovedChange?.(ids, false);
    // Not `all`: a server would then also mark old ones as unread.
    else changeRead(ids, false, false);
    setUndo(null);
  }

  function press(
    notification: InboxNotification,
    event: MouseEvent<HTMLElement>,
  ) {
    if (!notification.read) changeRead([notification.id], true, false);
    onNotificationClick?.(notification, event);

    const goesSomewhere = notification.href || onNotificationClick;
    if (goesSomewhere && !opensNewTab(event)) onClose();
  }

  // A link in the footer goes somewhere too.
  function pressFooter(event: MouseEvent<HTMLElement>) {
    const isLink = (event.target as Element).closest("a");
    if (isLink && !opensNewTab(event)) onClose();
  }

  const isEmpty = shown.length === 0;
  const failed = status === "error";
  // An error or a refresh never hides rows that are already there.
  const nothingYet = notifications.length === 0 && status !== "success";

  return (
    <>
      <NotificationHeader
        titleId={titleId}
        unread={unread}
        filter={filter}
        onFilterChange={(next) => {
          setFilter(next);
          setJustRead([]);
        }}
        onReadAll={readAll}
        isSheet={isSheet}
        startDrag={startDrag}
        onClose={onClose}
      />
      <div className="relative flex min-h-0 flex-1 flex-col">
        {failed && (
          <NotificationError compact={!nothingYet} onRetry={onRetry} />
        )}
        {nothingYet && !failed && <NotificationSkeleton />}
        {!nothingYet && isEmpty && (
          <>
            <NotificationMessage
              icon={<CheckIcon />}
              title="You're all caught up"
              detail={
                filter === "unread"
                  ? "You've read everything."
                  : "New notifications will show up here."
              }
            />
            {onLoadMore && (
              <NotificationLoadMore
                status={loadMoreStatus}
                onLoadMore={onLoadMore}
              />
            )}
          </>
        )}
        {!nothingYet && !isEmpty && (
          <NotificationList
            // A new list for each filter, so it starts at the top.
            key={filter}
            notifications={shown}
            onPress={press}
            onReadChange={readOne}
            onRemove={onRemovedChange && remove}
            onLoadMore={onLoadMore}
            loadMoreStatus={loadMoreStatus}
          />
        )}
        <NotificationUndo
          undo={undo}
          hold={hold}
          onUndo={(event) => {
            // Undo goes away with the bar.
            focusPanel(event.currentTarget);
            if (undo) takeBack(undo);
          }}
        />
      </div>
      {footer && (
        // biome-ignore lint/a11y/noStaticElementInteractions: the link inside is what people press.
        // biome-ignore lint/a11y/useKeyWithClickEvents: Enter on a link is a click too.
        <div
          onClick={pressFooter}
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
