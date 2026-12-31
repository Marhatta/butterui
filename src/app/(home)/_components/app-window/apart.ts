"use client";

import type { MotionStyle, MotionValue } from "motion/react";
import { createContext, useContext } from "react";

/**
 * How far the app around the parts has faded, from 0 (all there) to 1 (only
 * the parts are left). It follows the scroll, or is one fixed number.
 */
export type Apart = MotionValue<number> | number;

export const ApartContext = createContext<Apart>(0);

/** Hands that number to the CSS of one element, as `--apart`. */
export function apartStyle(apart: Apart) {
  return { "--apart": apart } as MotionStyle;
}

/** The same, for an element inside the app. */
export function useApartStyle() {
  return apartStyle(useContext(ApartContext));
}
