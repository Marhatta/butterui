"use client";

import { AnimatePresence } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type MouseEvent,
  type ReactNode,
  useId,
  useImperativeHandle,
  useRef,
} from "react";
import { useControllableState } from "@/components/butterui/hooks/use-controllable-state";
import { NotificationBell } from "./notification-bell";
import { NotificationContent } from "./notification-content";
import { NotificationPanel } from "./notification-panel";
import type {
  InboxNotification,
  InboxStatus,
  LoadMoreStatus,
  ReadChangeDetails,
} from "./notification-types";

export {
  NotificationAction,
  type NotificationActionProps,
} from "./notification-action";
export {
  NotificationBadge,
  type NotificationBadgeProps,
} from "./notification-badge";
export type {
  InboxNotification,
  InboxStatus,
  LoadMoreStatus,
  ReadChangeDetails,
};

export type NotificationInboxOwnProps = {
  /** The notifications, newest first. Your app owns this list. */
  notifications: InboxNotification[];
  /** Called when people mark notifications as read or unread. "Mark all as read" and Undo call it too. */
  onReadChange: (
    ids: string[],
    read: boolean,
    details: ReadChangeDetails,
  ) => void;
  /** Where loading the list stands. Shows grey rows while pending, and a message when it failed. */
  status?: InboxStatus;
  /** Shows a Retry button when `status` is "error". */
  onRetry?: () => void;
  /** Lets people remove a row, with a button or a swipe. Undo calls it again with `removed` set to false. */
  onRemovedChange?: (ids: string[], removed: boolean) => void;
  /** Called when people press a row. Call `event.preventDefault()` to use your own router in place of the link. */
  onNotificationClick?: (
    notification: InboxNotification,
    event: MouseEvent<HTMLElement>,
  ) => void;
  /** Shows "Load older" at the end of the list. Leave it out when there are no more. */
  onLoadMore?: () => void;
  /** Where loading older notifications stands. */
  loadMoreStatus?: LoadMoreStatus;
  /** The number on the bell. Pass it when your server knows of more than you've loaded. Counted from the list if you leave it out. */
  unreadCount?: number;
  /** Replaces the count on the bell. Use a `NotificationBadge`. Shows only while something is unread. */
  badge?: ReactNode;
  /** Shown below the list, such as a link to all notifications. A press on a link closes the panel. */
  footer?: ReactNode;
  /** Whether the panel is showing. Pass it to control the panel yourself. */
  open?: boolean;
  /** Whether the panel starts open, when you don't control it. */
  defaultOpen?: boolean;
  /** Called when the panel opens or closes. */
  onOpenChange?: (open: boolean) => void;
};

export type NotificationInboxProps = NotificationInboxOwnProps &
  Omit<
    ComponentPropsWithoutRef<"button">,
    keyof NotificationInboxOwnProps | "children"
  >;

/** A bell with an unread count, and a panel with the notifications. Other props go to the bell. */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const NotificationInbox = forwardRef<
  HTMLButtonElement,
  NotificationInboxProps
>(function NotificationInbox(
  {
    notifications,
    onReadChange,
    status = "success",
    onRetry,
    onRemovedChange,
    onNotificationClick,
    onLoadMore,
    loadMoreStatus = "idle",
    unreadCount,
    badge,
    footer,
    open,
    defaultOpen = false,
    onOpenChange,
    onClick,
    ...props
  },
  ref,
) {
  const bell = useRef<HTMLButtonElement | null>(null);
  // The bell is needed here and by the app, so the app's `ref` gets the same
  // element.
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    ref,
    () => bell.current,
    [],
  );
  const titleId = useId();
  const [isOpen, setOpen] = useControllableState(
    open,
    defaultOpen,
    onOpenChange,
  );

  const currentUnreadCount =
    unreadCount ?? notifications.filter(({ read }) => !read).length;
  // The panel can ask twice, such as Escape and then the browser itself.
  const close = () => {
    if (isOpen) setOpen(false);
  };

  return (
    <>
      <NotificationBell
        {...props}
        ref={bell}
        unreadCount={currentUnreadCount}
        badge={badge}
        isStill={isOpen || status === "pending"}
        aria-expanded={isOpen}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) setOpen(!isOpen);
        }}
      />
      {/* Tells screen readers when the count changes. Silent while the panel is open. */}
      <span role="status" className="sr-only">
        {currentUnreadCount > 0 &&
          `${currentUnreadCount} unread ${currentUnreadCount === 1 ? "notification" : "notifications"}`}
      </span>
      <AnimatePresence>
        {isOpen && (
          <NotificationPanel
            key="panel"
            bell={bell}
            labelledBy={titleId}
            onClose={close}
          >
            {(panelProps) => (
              <NotificationContent
                {...panelProps}
                titleId={titleId}
                notifications={notifications}
                status={status}
                unreadCount={currentUnreadCount}
                onReadChange={onReadChange}
                onRemovedChange={onRemovedChange}
                onNotificationClick={onNotificationClick}
                onRetry={onRetry}
                onLoadMore={onLoadMore}
                loadMoreStatus={loadMoreStatus}
                footer={footer}
                onClose={close}
              />
            )}
          </NotificationPanel>
        )}
      </AnimatePresence>
    </>
  );
});
