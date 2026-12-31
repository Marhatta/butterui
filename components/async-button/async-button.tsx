"use client";

import { CheckIcon, CircleAlertIcon, LoaderCircleIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  butterShake,
  butterSnappy,
  MOTION_INTENSITY,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { useSteadyStatus } from "@/components/butterui/hooks/use-steady-status";
import { cn } from "@/lib/utils";

export type AsyncButtonStatus = "idle" | "pending" | "success" | "error";

export type AsyncButtonProps = Omit<
  ComponentPropsWithoutRef<"button">,
  // Motion uses these four names for its own events.
  "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"
> & {
  /** What the button shows. Your app decides when it changes. */
  status?: AsyncButtonStatus;
  /** Text beside the spinner. Without it, only the spinner shows. */
  pendingLabel?: ReactNode;
  /** Text beside the tick. Without it, only the tick shows. */
  successLabel?: ReactNode;
  /** Text beside the alert icon. Without it, the button says "Retry". */
  errorLabel?: ReactNode;
};

/** A button that shows idle, pending, success and error. */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const AsyncButton = forwardRef<HTMLButtonElement, AsyncButtonProps>(
  function AsyncButton(
    {
      status = "idle",
      children,
      pendingLabel,
      successLabel,
      errorLabel,
      type = "button",
      className,
      onClick,
      "aria-disabled": ariaDisabled,
      ...props
    },
    ref,
  ) {
    const reducedMotion = useReducedMotion() ?? false;
    const shownStatus = useSteadyStatus(status);
    // Blocked as soon as the task starts, and while the spinner is still up.
    const isBusy = isBusyStatus(status) || isBusyStatus(shownStatus);
    const isBlocked =
      isBusy || ariaDisabled === true || ariaDisabled === "true";

    const labels: Record<AsyncButtonStatus, ReactNode> = {
      idle: children,
      // `||`, so `false` or `null` never leaves the button without a name.
      pending: pendingLabel || <span className="sr-only">Working</span>,
      success: successLabel || <span className="sr-only">Done</span>,
      error: errorLabel || "Retry",
    };
    const icons: Record<AsyncButtonStatus, ReactNode> = {
      idle: null,
      pending: (
        // Animates only while visible. Reduced motion fades instead of spins.
        <LoaderCircleIcon
          className={cn(
            shownStatus === "pending" &&
              "animate-spin motion-reduce:animate-pulse",
          )}
        />
      ),
      success: <CheckIcon />,
      error: <CircleAlertIcon />,
    };

    function handleClick(event: MouseEvent<HTMLButtonElement>) {
      // preventDefault also stops a form from being sent twice.
      if (isBlocked) event.preventDefault();
      else onClick?.(event);
    }

    return (
      <>
        <motion.button
          {...props}
          ref={ref}
          type={type}
          // Not `disabled`, which would drop keyboard focus.
          aria-disabled={isBlocked || undefined}
          data-status={shownStatus}
          onClick={handleClick}
          initial={false}
          // Shakes like a "no" when the task fails.
          animate={{
            x: shownStatus === "error" && !reducedMotion ? SHAKE_POSITIONS : 0,
          }}
          // Always set, only the value changes. Removing it during a press would
          // leave the button shrunk, and would differ between server and browser.
          whileTap={{
            scale: isBlocked || reducedMotion ? 1 : 1 - 0.02 * MOTION_INTENSITY,
          }}
          transition={{ ...butterSnappy, x: butterShake }}
          className={cn(buttonStyles, className)}
        >
          {STATUSES.map((labelStatus) => (
            <Label
              key={labelStatus}
              isVisible={labelStatus === shownStatus}
              icon={icons[labelStatus]}
              reducedMotion={reducedMotion}
            >
              {labels[labelStatus]}
            </Label>
          ))}
        </motion.button>

        {/* Screen readers hear each change of status. */}
        <span role="status" className="sr-only">
          {shownStatus === "error" && "Failed. "}
          {shownStatus !== "idle" && labels[shownStatus]}
        </span>
      </>
    );
  },
);

const STATUSES = ["idle", "pending", "success", "error"] as const;

// Where the button moves: left, right, a smaller left and right, then still.
// `butterShake` sets how long that takes.
const SHAKE_POSITIONS = [0, -6, 6, -4, 4, 0].map((x) => x * MOTION_INTENSITY);

const buttonStyles = cn(
  // Layout. The invisible `after` box makes the tap area 44px tall.
  "relative inline-grid min-h-9 cursor-pointer min-w-9 select-none place-items-center px-3.5 py-1.5",
  "after:absolute after:-inset-y-1 after:inset-x-0",
  // Text and icons. Your own icons get the same size as the status icons.
  "font-medium text-[13.5px] text-butterui-primary-foreground tracking-[-0.01em]",
  "[&_svg:not([class*='size-'])]:size-3.5",
  // Surface: light from above, a crisp edge and a warm shadow.
  "rounded-(--butterui-radius) bg-butterui-primary",
  "[--deep:color-mix(in_oklab,var(--butterui-primary),black_45%)]",
  "bg-[linear-gradient(175deg,color-mix(in_oklab,white_16%,transparent),transparent)]",
  "shadow-(--shadow) [--shadow:inset_0_1px_0_color-mix(in_oklab,white_32%,transparent),0_0_0_1px_color-mix(in_oklab,var(--deep)_28%,transparent),0_1px_3px_color-mix(in_oklab,var(--deep)_18%,transparent),0_4px_12px_-4px_color-mix(in_oklab,var(--deep)_30%,transparent)]",
  // Hover adds light on top, so it works with any fill color. Phones have no
  // hover, so a press adds it too.
  "enabled:not-aria-disabled:hover:bg-[linear-gradient(175deg,color-mix(in_oklab,white_28%,transparent),color-mix(in_oklab,white_10%,transparent))]",
  "enabled:not-aria-disabled:active:bg-[linear-gradient(175deg,color-mix(in_oklab,white_28%,transparent),color-mix(in_oklab,white_10%,transparent))]",
  "enabled:not-aria-disabled:active:[--shadow:inset_0_1px_0_color-mix(in_oklab,white_18%,transparent),0_0_0_1px_color-mix(in_oklab,var(--deep)_32%,transparent),0_1px_2px_color-mix(in_oklab,var(--deep)_20%,transparent)]",
  // Error is flat and quiet, so it reads as a message.
  "data-[status=error]:bg-[color-mix(in_oklab,var(--butterui-danger)_9%,var(--butterui-surface))]",
  "data-[status=error]:bg-none data-[status=error]:text-butterui-danger",
  "data-[status=error]:[--deep:var(--butterui-danger)]",
  "data-[status=error]:[--shadow:0_0_0_1px_color-mix(in_oklab,var(--butterui-danger)_28%,transparent),0_1px_3px_color-mix(in_oklab,var(--butterui-danger)_10%,transparent)]",
  // Other states. High contrast mode drops shadows, so it needs a border.
  "focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2",
  "disabled:cursor-not-allowed disabled:opacity-50",
  // Blocked by your app with `aria-disabled`, not by a running task.
  "data-[status=idle]:aria-disabled:cursor-not-allowed data-[status=idle]:aria-disabled:opacity-50",
  "data-[status=pending]:cursor-progress",
  "forced-colors:border",
);

/** All labels share one grid cell, so the width never changes. */
function Label({
  isVisible,
  icon,
  reducedMotion,
  children,
}: {
  isVisible: boolean;
  icon: ReactNode;
  reducedMotion: boolean;
  children: ReactNode;
}) {
  const transition = reducedMotion ? reducedMotionFallback : butterSnappy;

  return (
    <motion.span
      aria-hidden={!isVisible}
      initial={false}
      animate={{ opacity: isVisible ? 1 : 0 }}
      transition={transition}
      className="col-start-1 row-start-1 inline-flex items-center gap-1.5"
    >
      {icon && (
        <motion.span
          className="inline-flex"
          initial={false}
          // Same on server and browser. Reduced motion only removes the travel.
          animate={{ scale: isVisible ? 1 : 0.7 }}
          transition={transition}
        >
          {icon}
        </motion.span>
      )}
      {children}
    </motion.span>
  );
}

function isBusyStatus(status: AsyncButtonStatus) {
  return status === "pending" || status === "success";
}
