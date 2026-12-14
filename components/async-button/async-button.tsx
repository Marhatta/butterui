"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type MouseEvent,
  type ReactNode,
  type SVGProps,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  butterShake,
  butterSnappy,
  MOTION_INTENSITY,
  reducedMotionFallback,
} from "@/lib/butter-motion";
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
    const shown = useSteadyStatus(status);
    // Blocked as soon as the task starts, and while the spinner is still up.
    const busy = isBusy(status) || isBusy(shown);
    const blocked = busy || ariaDisabled === true || ariaDisabled === "true";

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
            shown === "pending" && "animate-spin motion-reduce:animate-pulse",
          )}
        />
      ),
      success: <CheckIcon />,
      error: <CircleAlertIcon />,
    };

    function handleClick(event: MouseEvent<HTMLButtonElement>) {
      // preventDefault also stops a form from being sent twice.
      if (blocked) event.preventDefault();
      else onClick?.(event);
    }

    return (
      <>
        <motion.button
          {...props}
          ref={ref}
          type={type}
          // Not `disabled`, which would drop keyboard focus.
          aria-disabled={blocked || undefined}
          data-status={shown}
          onClick={handleClick}
          initial={false}
          // Shakes like a "no" when the task fails.
          animate={{
            x: shown === "error" && !reducedMotion ? SHAKE_POSITIONS : 0,
          }}
          // Always set, only the value changes. Removing it during a press would
          // leave the button shrunk, and would differ between server and browser.
          whileTap={{
            scale: blocked || reducedMotion ? 1 : 1 - 0.02 * MOTION_INTENSITY,
          }}
          transition={{ ...butterSnappy, x: butterShake }}
          className={cn(buttonStyles, className)}
        >
          {STATUSES.map((name) => (
            <Label
              key={name}
              active={name === shown}
              icon={icons[name]}
              reducedMotion={reducedMotion}
            >
              {labels[name]}
            </Label>
          ))}
        </motion.button>

        {/* Screen readers hear each change of status. */}
        <span role="status" className="sr-only">
          {shown === "error" && "Failed. "}
          {shown !== "idle" && labels[shown]}
        </span>
      </>
    );
  },
);

const STATUSES = ["idle", "pending", "success", "error"] as const;

// A task faster than the delay never shows a spinner. A spinner that does
// show stays long enough to be seen.
const SPINNER_DELAY = 150;
const SPINNER_MINIMUM = 400;

// Where the button moves: left, right, a smaller left and right, then still.
// `butterShake` sets how long that takes.
const SHAKE_POSITIONS = [0, -6, 6, -4, 4, 0].map((x) => x * MOTION_INTENSITY);

const buttonStyles = cn(
  // Layout. The invisible `after` box makes the tap area 44px tall.
  "relative inline-grid min-h-9 min-w-9 select-none place-items-center px-3.5 py-1.5",
  "after:absolute after:-inset-y-1 after:inset-x-0",
  // Text and icons. Your own icons get the same size as the status icons.
  "font-medium text-[13.5px] text-butterui-primary-foreground tracking-[-0.01em]",
  "[&_svg:not([class*='size-'])]:size-3.5",
  // Surface: light from above, a crisp edge and a warm shadow.
  "rounded-(--butterui-radius) bg-butterui-primary",
  "[--deep:color-mix(in_oklab,var(--butterui-primary),black_45%)]",
  "bg-[linear-gradient(175deg,color-mix(in_oklab,white_16%,transparent),transparent)]",
  "shadow-(--shadow) [--shadow:inset_0_1px_0_color-mix(in_oklab,white_32%,transparent),0_0_0_1px_color-mix(in_oklab,var(--deep)_28%,transparent),0_1px_3px_color-mix(in_oklab,var(--deep)_18%,transparent),0_4px_12px_-4px_color-mix(in_oklab,var(--deep)_30%,transparent)]",
  // Hover adds light on top, so it works with any fill color.
  "enabled:not-aria-disabled:hover:bg-[linear-gradient(175deg,color-mix(in_oklab,white_28%,transparent),color-mix(in_oklab,white_10%,transparent))]",
  "enabled:not-aria-disabled:active:[--shadow:inset_0_1px_0_color-mix(in_oklab,white_18%,transparent),0_0_0_1px_color-mix(in_oklab,var(--deep)_32%,transparent),0_1px_2px_color-mix(in_oklab,var(--deep)_20%,transparent)]",
  // Error is flat and quiet, so it reads as a message.
  "data-[status=error]:bg-[color-mix(in_oklab,var(--butterui-danger)_9%,var(--butterui-surface))]",
  "data-[status=error]:bg-none data-[status=error]:text-butterui-danger",
  "data-[status=error]:[--deep:var(--butterui-danger)]",
  "data-[status=error]:[--shadow:0_0_0_1px_color-mix(in_oklab,var(--butterui-danger)_28%,transparent),0_1px_3px_color-mix(in_oklab,var(--butterui-danger)_10%,transparent)]",
  // Other states. High contrast mode drops shadows, so it needs a border.
  "focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "data-[status=pending]:cursor-progress",
  "forced-colors:border",
);

/** All labels share one grid cell, so the width never changes. */
function Label({
  active,
  icon,
  reducedMotion,
  children,
}: {
  active: boolean;
  icon: ReactNode;
  reducedMotion: boolean;
  children: ReactNode;
}) {
  const transition = reducedMotion ? reducedMotionFallback : butterSnappy;

  return (
    <motion.span
      aria-hidden={!active}
      initial={false}
      animate={{ opacity: active ? 1 : 0 }}
      transition={transition}
      className="col-start-1 row-start-1 inline-flex items-center gap-1.5"
    >
      {icon && (
        <motion.span
          className="inline-flex"
          initial={false}
          // Same on server and browser. Reduced motion only removes the travel.
          animate={{ scale: active ? 1 : 0.7 }}
          transition={transition}
        >
          {icon}
        </motion.span>
      )}
      {children}
    </motion.span>
  );
}

function isBusy(status: AsyncButtonStatus) {
  return status === "pending" || status === "success";
}

/** Holds back a spinner that would only flash, and keeps a shown one readable. */
function useSteadyStatus(status: AsyncButtonStatus) {
  const [steady, setSteady] = useState(status);
  const spinnerShownAt = useRef(0);

  useEffect(() => {
    if (status === steady) return;

    let wait = 0;
    // A retry shows at once, so a fast second failure is still seen.
    if (status === "pending") wait = steady === "error" ? 0 : SPINNER_DELAY;
    else if (steady === "pending") {
      wait = spinnerShownAt.current + SPINNER_MINIMUM - Date.now();
    }

    const timer = setTimeout(() => {
      if (status === "pending") spinnerShownAt.current = Date.now();
      setSteady(status);
    }, wait);
    return () => clearTimeout(timer);
  }, [status, steady]);

  // Only changes into or out of pending wait. Others show in the same render.
  return status === "pending" || steady === "pending" ? steady : status;
}

/*
 * Icons. Plain SVGs, so there is no icon package to install. To use your own
 * icon set, change what these return. The paths come from Lucide
 * (https://lucide.dev), ISC License, Copyright (c) 2026 Lucide Icons and
 * Contributors.
 */

function Icon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      // Decorative. The label and the status line say what happened.
      aria-hidden="true"
      {...props}
    />
  );
}

// Lucide: check
function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M20 6 9 17l-5-5" />
    </Icon>
  );
}

// Lucide: circle-alert
function CircleAlertIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </Icon>
  );
}

// Lucide: loader-circle
function LoaderCircleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </Icon>
  );
}
