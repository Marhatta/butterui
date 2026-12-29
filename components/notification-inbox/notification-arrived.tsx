"use client";

import { ArrowUpIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { cn } from "@/lib/utils";
import { focusStyles, pressStyles } from "./notification-styles";

/** "2 new", over the top of the list. A press goes up to them. */
export function NotificationArrived({
  count,
  joined,
  onPress,
}: {
  count: number;
  /** New rows people can already see. Only read out by screen readers. */
  joined: number;
  onPress: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const y = reducedMotion ? 0 : -12;

  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center"
    >
      {joined > 0 && <span className="sr-only">{joined} new</span>}
      <AnimatePresence>
        {count > 0 && (
          <motion.div
            initial={{ opacity: 0, y }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y }}
            transition={reducedMotion ? reducedMotionFallback : butterSpring}
          >
            <button
              type="button"
              onClick={onPress}
              className={cn(
                "pointer-events-auto relative flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 font-medium text-sm tabular-nums shadow-md",
                "bg-butterui-primary text-butterui-primary-foreground forced-colors:border",
                // Makes the tap area 44px tall.
                "after:absolute after:-inset-1.5",
                pressStyles,
                focusStyles,
              )}
            >
              <ArrowUpIcon aria-hidden className="size-4" />
              {count} new
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
