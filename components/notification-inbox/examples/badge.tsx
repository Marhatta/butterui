"use client";

import {
  NotificationBadge,
  NotificationInbox,
} from "@/components/notification-inbox/notification-inbox";
import { sampleNotifications } from "./parts/sample-notifications";
import { useFakeInbox } from "./parts/use-fake-inbox";

/** A dot in place of the count, and a count in another color. */
export default function NotificationBadges() {
  const inbox = useFakeInbox(sampleNotifications);
  const unread = inbox.notifications.filter(({ read }) => !read).length;

  return (
    <div className="flex gap-6">
      <NotificationInbox
        notifications={inbox.notifications}
        onReadChange={inbox.setRead}
        badge={<NotificationBadge />}
      />
      <NotificationInbox
        notifications={inbox.notifications}
        onReadChange={inbox.setRead}
        badge={
          <NotificationBadge className="bg-blue-600 text-white">
            {unread}
          </NotificationBadge>
        }
      />
    </div>
  );
}
