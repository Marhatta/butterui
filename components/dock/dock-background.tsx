"use client";

import {
  type MotionValue,
  motion,
  useSpring,
  useTransform,
} from "motion/react";
import { useContext, useRef } from "react";
import { butterSnappy } from "@/components/butterui/butter-motion";
import { cn } from "@/lib/utils";
import { DockContext } from "./dock-context";

/**
 * The panel behind the icons. When icons grow, the row gets longer, so the
 * panel must get longer too, or the big icons would stick out past its edges.
 *
 * Stretching one rounded box (`scaleX`) would squash its round corners into
 * ovals. So instead there are two copies of the same box, stacked:
 * - the start cap shows only its start corners (its end corners are cut off)
 * - the end cap shows only its end corners (its start corners are cut off)
 * When the icons grow, the caps slide apart. Their middles overlap, so it
 * still looks like one box, and the corners stay round because nothing is
 * stretched. Example: the row gets 20px longer, the start cap slides 8px one
 * way and the end cap 12px the other.
 *
 * A short dock, or a big corner radius, leaves too little middle for the caps
 * to overlap. So a middle strip with square ends fills the space between the
 * corners. Square ends look fine stretched, so the strip stretches.
 *
 * The soft shadow stretches too. A blurry shadow looks fine stretched.
 */
export function DockBackground({ vertical }: { vertical: boolean }) {
  const { positions } = useContext(DockContext);
  // How far each cap slides. The end cap goes as far as the start cap, plus
  // the extra length. The springs keep the panel moving with the icons.
  const startShift = useSpring(
    useTransform(positions, ({ backgroundStartShift }) => backgroundStartShift),
    butterSnappy,
  );
  const endShift = useSpring(
    useTransform(
      positions,
      ({ backgroundStartShift, extraLength }) =>
        backgroundStartShift + extraLength,
    ),
    butterSnappy,
  );
  const lengthRatio = useSpring(
    useTransform(positions, ({ lengthRatio }) => lengthRatio),
    butterSnappy,
  );
  // The strip's normal length is the dock minus both corners. It grows by the
  // whole extra length, so its ratio is bigger than the dock's.
  const middleStrip = useRef<HTMLDivElement | null>(null);
  const middleLengthRatio = useSpring(
    useTransform(positions, ({ extraLength }) => {
      const length = vertical
        ? middleStrip.current?.offsetHeight
        : middleStrip.current?.offsetWidth;
      return length ? 1 + extraLength / length : 1;
    }),
    butterSnappy,
  );
  // Slides along the dock: sideways in a row, up and down in a column.
  const slideBy = (value: MotionValue<number>) =>
    vertical ? { y: value } : { x: value };

  return (
    <>
      {/* The shadow: an invisible box that only carries the shadow. It's the
          only layer that stretches, from its start edge, to the new length. */}
      <motion.div
        aria-hidden
        style={{
          ...slideBy(startShift),
          [vertical ? "scaleY" : "scaleX"]: lengthRatio,
        }}
        className={cn(
          backgroundStyles,
          "origin-top-left border-transparent bg-transparent",
          // The text color on gold is dark in light and dark mode. The normal
          // text color would glow in dark mode.
          "shadow-[0_8px_24px_-8px_color-mix(in_oklab,var(--butterui-primary-foreground)_22%,transparent)]",
        )}
      />
      {/* The middle strip: from the end of the start corners to the start of
          the end corners, with no rounding and no border on its ends. */}
      <motion.div
        ref={middleStrip}
        aria-hidden
        style={{
          ...slideBy(startShift),
          [vertical ? "scaleY" : "scaleX"]: middleLengthRatio,
        }}
        className={cn(
          "absolute border-butterui-border bg-butterui-surface",
          cornerStyles,
          vertical
            ? "inset-x-0 inset-y-(--corner) origin-top border-x"
            : "inset-x-(--corner) inset-y-0 origin-left border-y",
        )}
      />
      {/* The start cap. The clip cuts a corner-wide strip off its end side,
          so only its start corners show. */}
      <motion.div
        aria-hidden
        style={slideBy(startShift)}
        className={cn(
          backgroundStyles,
          vertical
            ? "[clip-path:inset(0_0_var(--corner)_0)]"
            : "[clip-path:inset(0_var(--corner)_0_0)]",
        )}
      />
      {/* The end cap. The clip cuts a corner-wide strip off its start side,
          so only its end corners show. */}
      <motion.div
        aria-hidden
        style={slideBy(endShift)}
        className={cn(
          backgroundStyles,
          vertical
            ? "[clip-path:inset(var(--corner)_0_0_0)]"
            : "[clip-path:inset(0_0_0_var(--corner))]",
        )}
      />
    </>
  );
}

// The corner size, used for the rounding, the clips and the strip, so they all
// meet. It stops at 30px, half the dock's thickness, because a corner can't be
// rounder than that.
const cornerStyles = "[--corner:min(calc(var(--butterui-radius)*2.5),30px)]";

// Shared by the shadow and the caps: each one exactly covers the dock.
const backgroundStyles = cn(
  "absolute inset-0",
  cornerStyles,
  "rounded-(--corner) border border-butterui-border bg-butterui-surface",
);
