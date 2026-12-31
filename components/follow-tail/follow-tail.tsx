"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useImperativeHandle,
  useRef,
} from "react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { useControllableState } from "@/components/butterui/hooks/use-controllable-state";
import { cn } from "@/lib/utils";
import { FollowTailContext } from "./follow-tail-context";
import { FollowTailDivider } from "./follow-tail-divider";
import { FollowTailFade } from "./follow-tail-fade";
import { FollowTailPill } from "./follow-tail-pill";
import { useFollowTail } from "./use-follow-tail";

// Everything the scroller offers is imported from this file.
export {
  FollowTailContent,
  type FollowTailContentProps,
} from "./follow-tail-content";
export {
  FollowTailDivider,
  type FollowTailDividerProps,
} from "./follow-tail-divider";
export { FollowTailPill, type FollowTailPillProps } from "./follow-tail-pill";

export type FollowTailProps = ComponentPropsWithoutRef<"section"> & {
  /** Whether it stays at the end as content arrives. Pass it to control this yourself. Setting it to true goes to the end. */
  following?: boolean;
  /** Whether it starts at the end and follows, when you don't control it. */
  defaultFollowing?: boolean;
  /** Called when people scroll away from the end, and when they come back. */
  onFollowingChange?: (following: boolean) => void;
  /** The button that goes back to the end. Pass your own words, a `FollowTailPill` to style it, or false to hide it. */
  pill?: ReactNode;
  /** Shows a line above the first new row, and the pill goes there first. Pass your own word, or a `FollowTailDivider` to style it. */
  divider?: ReactNode;
  /** Stops at the start of a new row that's taller than the box, such as a long AI answer, so people can read it from the top. */
  stopAtLongRows?: boolean;
} & FollowTailName;

/**
 * The scroll area can take keyboard focus, so it needs a name, such as "Build
 * log", for screen readers. Either `aria-label` or `aria-labelledby` is required.
 */
type FollowTailName =
  | { "aria-label": string; "aria-labelledby"?: string }
  | { "aria-label"?: string; "aria-labelledby": string };

/** A scroll area that stays at the newest content until people scroll up. */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const FollowTail = forwardRef<HTMLElement | null, FollowTailProps>(
  function FollowTail(
    {
      following: followingProp,
      defaultFollowing = true,
      onFollowingChange,
      pill = true,
      divider = false,
      stopAtLongRows = false,
      className,
      children,
      ...props
    },
    ref,
  ) {
    const reducedMotion = useReducedMotion();
    const scroller = useRef<HTMLElement>(null);
    // The scroller is needed here and by the app, so the app's `ref` gets the
    // same element.
    useImperativeHandle<HTMLElement | null, HTMLElement | null>(
      ref,
      () => scroller.current,
      [],
    );

    const [following, setFollowing] = useControllableState(
      followingProp,
      defaultFollowing,
      onFollowingChange,
    );
    const hasPill = pill !== false && pill !== null;
    const hasDivider = divider !== false && divider !== null;
    const {
      setContent,
      showPill,
      showDivider,
      dividerRef,
      news,
      goToPillGoal,
    } = useFollowTail(scroller, following, setFollowing, {
      stopAtLongRows,
      hasDivider,
    });

    return (
      <FollowTailContext.Provider value={{ setContent, ...news, goToPillGoal }}>
        <section
          // biome-ignore lint/a11y/noNoninteractiveTabindex: people who use a keyboard need focus here to scroll
          tabIndex={0}
          {...props}
          ref={scroller}
          data-following={following || undefined}
          className={cn(
            "scrollbar-thin scrollbar-thumb-butterui-muted/75 scrollbar-track-transparent overflow-auto",
            "focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:-outline-offset-2",
            className,
            // Needed to measure rows, and to turn off the browser's own ways of
            // moving, which would work against the ones here.
            "relative scroll-auto [overflow-anchor:none]",
          )}
        >
          {children}
          {showDivider && (
            <div
              ref={dividerRef}
              className="pointer-events-none absolute inset-x-0 -translate-y-1/2"
            >
              {divider === true ? (
                <FollowTailDivider />
              ) : typeof divider === "string" ? (
                <FollowTailDivider>{divider}</FollowTailDivider>
              ) : (
                divider
              )}
            </div>
          )}
          {/* Floats over the rows. With no height, and with `contain-layout`, the pill never makes the content longer. */}
          <div className="pointer-events-none sticky bottom-0 left-0 z-10 h-0 bg-inherit contain-layout">
            <AnimatePresence>
              {showPill && hasPill && <FollowTailFade key="fade" />}
              {showPill && hasPill && (
                <motion.div
                  key="pill"
                  data-follow-tail-pill
                  initial={{ opacity: 0, y: 12, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.9 }}
                  transition={
                    reducedMotion ? reducedMotionFallback : butterSpring
                  }
                  className="absolute inset-x-0 bottom-3 flex justify-center *:pointer-events-auto"
                >
                  {pill === true ? (
                    <FollowTailPill />
                  ) : typeof pill === "string" ? (
                    <FollowTailPill>{pill}</FollowTailPill>
                  ) : (
                    pill
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </FollowTailContext.Provider>
    );
  },
);
