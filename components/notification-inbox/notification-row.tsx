"use client";

import { motion, useIsPresent, useReducedMotion } from "motion/react";
import { forwardRef, type MouseEvent, useId } from "react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { safeHref } from "@/components/butterui/safe-href";
import { cn } from "@/lib/utils";
import { shortTime } from "./notification-dates";
import { NotificationRowControls } from "./notification-row-controls";
import { NotificationSwipe } from "./notification-swipe";
import type { InboxNotification } from "./notification-types";

export type NotificationRowProps = {
  notification: InboxNotification;
  now: Date;
  onPress: (event: MouseEvent<HTMLElement>) => void;
  onReadChange: (read: boolean) => void;
  onRemove?: () => void;
};

/** One notification. */
// The list needs the `ref` to take a removed row out of the way while it closes.
export const NotificationRow = forwardRef<HTMLLIElement, NotificationRowProps>(
  function NotificationRow(
    { notification, now, onPress, onReadChange, onRemove },
    ref,
  ) {
    const reducedMotion = useReducedMotion();
    const id = useId();
    const isPresent = useIsPresent();
    const { title, detail, icon, actions, read = false } = notification;
    const href = safeHref(notification.href);
    const date = new Date(notification.date);
    // One broken date from a server should not take the whole panel down.
    const hasDate = !Number.isNaN(date.getTime());

    const mainProps = {
      id: `${id}title`,
      "aria-describedby": `${id}about ${id}time`,
      "data-row-main": true,
      onClick: onPress,
      className: cn(
        "cursor-pointer wrap-break-word text-start text-sm leading-5 outline-none",
        read ? "text-butterui-muted" : "font-semibold",
        // Stretches over the whole row, so a press anywhere counts.
        "after:absolute after:inset-0 after:rounded-[calc(var(--corner)*0.75)] active:after:bg-butterui-foreground/5",
        "focus-visible:after:outline-2 focus-visible:after:outline-butterui-ring focus-visible:after:-outline-offset-2",
      ),
    };

    return (
      <motion.li
        ref={ref}
        data-leaving={isPresent ? undefined : ""}
        layout="position"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
        // Closes from the bottom, as fast as the rows below move up.
        exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
        transition={reducedMotion ? reducedMotionFallback : butterSpring}
        className="group/row relative mx-2 overflow-hidden rounded-[calc(var(--corner)*0.75)]"
      >
        <NotificationSwipe onRemove={onRemove}>
          <div className="relative flex gap-3 px-4 pt-3 pb-1.5 hover:bg-butterui-raised/60 pointer-coarse:pb-0">
            {icon && (
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-butterui-foreground/7 font-medium text-butterui-foreground text-xs [&>svg]:size-4"
              >
                {icon}
              </span>
            )}
            <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
              {href ? (
                <a href={href} {...mainProps}>
                  {title}
                </a>
              ) : (
                <button type="button" {...mainProps}>
                  {title}
                </button>
              )}
              <div
                id={`${id}about`}
                className="flex w-full flex-col gap-0.5 text-butterui-muted text-sm leading-5"
              >
                {!read && <span className="sr-only">Unread.</span>}
                {detail && (
                  <p className="line-clamp-2 wrap-break-word">{detail}</p>
                )}
              </div>
              {/* `z-10`: above the press area of the row. */}
              {actions && (
                <div className="relative z-10 mt-2 mb-1 flex flex-wrap gap-2">
                  {actions}
                </div>
              )}
              <div className="flex min-h-7 w-full flex-wrap items-center gap-x-2 pointer-coarse:min-h-11">
                {hasDate && (
                  <time
                    id={`${id}time`}
                    dateTime={date.toISOString()}
                    className={cn(
                      "text-xs",
                      read
                        ? "text-butterui-muted"
                        : "font-semibold text-butterui-accent",
                    )}
                  >
                    {shortTime(date, now)}
                  </time>
                )}
                <NotificationRowControls
                  titleId={mainProps.id}
                  read={read}
                  onReadChange={onReadChange}
                  onRemove={onRemove}
                />
              </div>
            </div>
          </div>
        </NotificationSwipe>
      </motion.li>
    );
  },
);
