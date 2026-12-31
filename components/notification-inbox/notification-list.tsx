"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type MouseEvent, useId, useRef } from "react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { NotificationArrived } from "./notification-arrived";
import { groupByDay } from "./notification-dates";
import { focusNextRow } from "./notification-focus";
import { NotificationLoadMore } from "./notification-load-more";
import { NotificationRow } from "./notification-row";
import type { InboxNotification, LoadMoreStatus } from "./notification-types";
import { useArrivedRows } from "./use-arrived-rows";
import { useNow } from "./use-now";

export type NotificationListProps = {
  notifications: InboxNotification[];
  onPress: (
    notification: InboxNotification,
    event: MouseEvent<HTMLElement>,
  ) => void;
  onReadChange: (id: string, read: boolean) => void;
  onRemove?: (id: string) => void;
  onLoadMore?: () => void;
  loadMoreStatus: LoadMoreStatus;
};

/** The rows, under "Today" and "Earlier". */
export function NotificationList({
  notifications,
  onPress,
  onReadChange,
  onRemove,
  onLoadMore,
  loadMoreStatus,
}: NotificationListProps) {
  const reducedMotion = useReducedMotion();
  const listId = useId();
  const now = useNow();
  const scroller = useRef<HTMLDivElement>(null);
  const arrivals = useArrivedRows(
    scroller,
    notifications.map((notification) => notification.id),
  );

  function goToTop() {
    scroller.current?.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth",
    });
    // The button goes away, so focus moves on to the newest row.
    scroller.current
      ?.querySelector<HTMLElement>("[data-row-main]")
      ?.focus({ preventScroll: true });
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <NotificationArrived
        newAboveCount={arrivals.newAboveCount}
        newInViewCount={arrivals.newInViewCount}
        onPress={goToTop}
      />
      <motion.div
        ref={scroller}
        // Tells Motion about the scrolling, so rows slide from the right spot.
        layoutScroll
        {...arrivals.listProps}
        // The browser also tries to keep people's place. Two at once would move it twice.
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain pb-18 [overflow-anchor:none] scrollbar-thin scrollbar-thumb-butterui-muted/50 scrollbar-track-transparent"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {groupByDay(notifications, now).map(({ title, items }) => (
            <motion.section
              key={title}
              layout="position"
              aria-labelledby={`${listId}${title}`}
              // Only the heading fades. The last row closes by itself.
              initial="shown"
              animate="shown"
              exit="gone"
              transition={reducedMotion ? reducedMotionFallback : butterSpring}
            >
              <motion.h3
                variants={{ shown: { opacity: 1 }, gone: { opacity: 0 } }}
                id={`${listId}${title}`}
                className="px-6 pt-4 pb-1 font-medium text-butterui-muted text-xs"
              >
                {title}
              </motion.h3>
              <ul className="relative">
                {/* `propagate`: the last row also leaves when its heading does. */}
                <AnimatePresence initial={false} mode="popLayout" propagate>
                  {items.map((notification) => (
                    <NotificationRow
                      key={notification.id}
                      notification={notification}
                      now={now}
                      onPress={(event) => onPress(notification, event)}
                      onReadChange={(read) =>
                        onReadChange(notification.id, read)
                      }
                      onRemove={
                        onRemove &&
                        (() => {
                          focusNextRow(scroller.current);
                          onRemove(notification.id);
                        })
                      }
                    />
                  ))}
                </AnimatePresence>
              </ul>
            </motion.section>
          ))}
        </AnimatePresence>
        {onLoadMore && (
          <NotificationLoadMore
            status={loadMoreStatus}
            onLoadMore={onLoadMore}
          />
        )}
      </motion.div>
    </div>
  );
}
