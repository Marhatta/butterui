import { CheckIcon } from "lucide-react";
import type { InboxFilter } from "./notification-filter";
import { NotificationLoadMore } from "./notification-load-more";
import { NotificationMessage } from "./notification-message";
import type { LoadMoreStatus } from "./notification-types";

/** Shows in place of the list when there's nothing in it. */
export function NotificationEmpty({
  filter,
  onLoadMore,
  loadMoreStatus,
}: {
  filter: InboxFilter;
  onLoadMore?: () => void;
  loadMoreStatus: LoadMoreStatus;
}) {
  return (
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
        <NotificationLoadMore status={loadMoreStatus} onLoadMore={onLoadMore} />
      )}
    </>
  );
}
