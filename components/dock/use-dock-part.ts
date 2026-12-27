import { type MotionValue, useSpring, useTransform } from "motion/react";
import type { RefObject } from "react";
import { butterSnappy } from "@/components/butterui/butter-motion";
import type { DockPositions } from "./dock-magnify";

/**
 * The scale and slide of one dock item or separator. `shift` runs along the
 * dock, so it is `x` in a row and `y` in a column. They follow the dock's
 * positions through a spring, so every move is smooth and can turn back
 * halfway. They are motion values, so the item never re-renders while the
 * pointer moves.
 */
export function useDockPart(
  ref: RefObject<HTMLElement | null>,
  positions: MotionValue<DockPositions>,
) {
  const indexIn = (p: DockPositions) =>
    ref.current ? p.parts.indexOf(ref.current) : -1;

  const scale = useSpring(
    useTransform(positions, (p) => p.scales[indexIn(p)] ?? 1),
    butterSnappy,
  );
  const shift = useSpring(
    useTransform(positions, (p) => p.shifts[indexIn(p)] ?? 0),
    butterSnappy,
  );

  return { scale, shift };
}
