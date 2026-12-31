"use client";

import { BellIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
} from "react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { cn } from "@/lib/utils";
import { NotificationBadge } from "./notification-badge";
import { focusStyles, pressStyles } from "./notification-styles";
import { useBellSwing } from "./use-bell-swing";

export type NotificationBellProps = ComponentPropsWithoutRef<"button"> & {
  unreadCount: number;
  badge?: ReactNode;
  /** Holds the bell still. */
  isStill: boolean;
};

/** The button that opens the inbox, with the unread count on its corner. */
export const NotificationBell = forwardRef<
  HTMLButtonElement,
  NotificationBellProps
>(function NotificationBell(
  { unreadCount, badge, isStill, className, ...props },
  ref,
) {
  const reducedMotion = useReducedMotion();
  const rotate = useBellSwing(unreadCount, isStill);
  const countText = unreadCount > 99 ? "99+" : unreadCount;

  return (
    <button
      type="button"
      aria-label={
        unreadCount > 0 ? `Notifications, ${countText} unread` : "Notifications"
      }
      aria-haspopup="dialog"
      {...props}
      ref={ref}
      className={cn(
        "relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full",
        "text-butterui-foreground hover:bg-butterui-raised aria-expanded:bg-butterui-raised",
        pressStyles,
        focusStyles,
        className,
      )}
    >
      {/* Turns around its top, like a bell on a hook. */}
      <motion.span aria-hidden style={{ rotate, originY: 0 }}>
        <BellIcon className="size-5" />
      </motion.span>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1 flex ps-6"
      >
        <AnimatePresence initial={false}>
          {unreadCount > 0 && (
            <motion.span
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={reducedMotion ? reducedMotionFallback : butterSpring}
            >
              {badge ?? <NotificationBadge>{countText}</NotificationBadge>}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </button>
  );
});
