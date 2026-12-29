import type { ReactNode } from "react";

// Not called `Notification`, because browsers already have a type with that name.
export type InboxNotification = {
  /** Unique in the list, and the same for the life of the notification. */
  id: string;
  /** What happened, such as "Maya commented on Homepage". */
  title: ReactNode;
  /** One or two more lines, such as the start of the comment. */
  detail?: ReactNode;
  /** When it happened. A `Date`, or what your server sends, such as "2026-12-28T09:30:00Z". */
  date: Date | string | number;
  /** Whether people have read it. */
  read?: boolean;
  /** Where a press goes. The row is then a real link. */
  href?: string;
  /** Shown at the start of the row, such as an icon or a photo. */
  icon?: ReactNode;
  /** Buttons below the text, such as Accept and Decline. Use `NotificationAction`. */
  actions?: ReactNode;
};

/** Where loading the list stands. */
export type InboxStatus = "pending" | "success" | "error";

/** Where loading older notifications stands. */
export type LoadMoreStatus = "idle" | "pending" | "error";

export type ReadChangeDetails = {
  /** True for "Mark all as read". Your server can then include the ones you haven't loaded. */
  all: boolean;
};
