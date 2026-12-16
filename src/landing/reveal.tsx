"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { MOTION_INTENSITY } from "@/components/butterui/butter-motion";
import { smoothSpring } from "./smooth";

/**
 * Fades a section up the first time it scrolls into view. With reduced
 * motion, it only fades.
 */
export function Reveal({
  children,
  delay = 0,
}: {
  children: ReactNode;
  /** Seconds to wait before starting. */
  delay?: number;
}) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      // Same starting point on server and client, so hydration matches.
      initial={{ opacity: 0, y: 24 * MOTION_INTENSITY }}
      whileInView={{ opacity: 1, y: 0 }}
      // Starts a little before the section is fully on screen, and only once.
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={
        reducedMotion
          ? { opacity: { duration: 0.3, delay }, y: { duration: 0 } }
          : { ...smoothSpring, visualDuration: 0.9, delay }
      }
    >
      {children}
    </motion.div>
  );
}
