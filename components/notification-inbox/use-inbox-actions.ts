import type { NotificationInboxOwnProps } from "./notification-inbox";
import type { InboxUndo, useInboxUndo } from "./use-inbox-undo";

type Options = Pick<
  NotificationInboxOwnProps,
  "notifications" | "onReadChange" | "onRemovedChange"
> & {
  unreadCount: number;
  setUndo: ReturnType<typeof useInboxUndo>["setUndo"];
  /** Called with the rows that were just marked as read. */
  onRead: (ids: string[]) => void;
};

/** What people can do with the rows. Your app hears about each change. */
export function useInboxActions({
  notifications,
  unreadCount,
  onReadChange,
  onRemovedChange,
  setUndo,
  onRead,
}: Options) {
  function changeRead(ids: string[], read: boolean, all = false) {
    if (read) onRead(ids);
    onReadChange(ids, read, { all });
  }

  function readAll() {
    const ids = notifications.filter(({ read }) => !read).map(({ id }) => id);
    changeRead(ids, true, true);
    setUndo({ action: "read", ids, text: `${unreadCount} marked as read` });
  }

  function remove(id: string) {
    onRemovedChange?.([id], true);
    // Rows removed one after the other come back together.
    setUndo((previousUndo) => {
      const ids =
        previousUndo?.action === "removed" ? [...previousUndo.ids, id] : [id];
      const text =
        ids.length === 1
          ? "Notification removed"
          : `${ids.length} notifications removed`;
      return { action: "removed", ids, text };
    });
  }

  function undoChange({ action, ids }: InboxUndo) {
    if (action === "removed") onRemovedChange?.(ids, false);
    // Not `all`: a server would then also mark old ones as unread.
    else changeRead(ids, false);
    setUndo(null);
  }

  return { changeRead, readAll, remove, undoChange };
}
