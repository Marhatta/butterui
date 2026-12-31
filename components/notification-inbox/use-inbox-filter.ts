import { useState } from "react";
import type { InboxFilter } from "./notification-filter";
import type { InboxNotification } from "./notification-types";

/** Remembers which filter people picked, and leaves out the other rows. */
export function useInboxFilter(notifications: InboxNotification[]) {
  const [filter, setFilter] = useState<InboxFilter>("all");
  // Rows read while "Unread" is showing stay until people leave it. Otherwise
  // a row would go away under their finger.
  const [justReadIds, setJustReadIds] = useState<string[]>([]);

  const unreadOrJustRead = notifications.filter(
    ({ id, read }) => !read || justReadIds.includes(id),
  );

  return {
    filter,
    shownNotifications: filter === "all" ? notifications : unreadOrJustRead,
    changeFilter(next: InboxFilter) {
      setFilter(next);
      setJustReadIds([]);
    },
    keepShowing(ids: string[]) {
      setJustReadIds((previousIds) => [...previousIds, ...ids]);
    },
  };
}
