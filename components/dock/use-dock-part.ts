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
  partRef: RefObject<HTMLElement | null>,
  positions: MotionValue<DockPositions>,
) {
  const indexOfPart = ({ parts }: DockPositions) =>
    partRef.current ? parts.indexOf(partRef.current) : -1;

  const scale = useSpring(
    useTransform(
      positions,
      (current) => current.scales[indexOfPart(current)] ?? 1,
    ),
    butterSnappy,
  );
  const shift = useSpring(
    useTransform(
      positions,
      (current) => current.shifts[indexOfPart(current)] ?? 0,
    ),
    butterSnappy,
  );

  return { scale, shift };
}
