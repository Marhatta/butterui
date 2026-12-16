"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import {
  butterSpring,
  MOTION_INTENSITY,
} from "@/components/butterui/butter-motion";
import { smoothSpring } from "./smooth";

/** One word of the headline. Rises into place after `delay` seconds. */
function Word({ children, delay }: { children: ReactNode; delay: number }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.span
      className="inline-block"
      initial={{ opacity: 0, y: "0.35em" }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reducedMotion
          ? { opacity: { duration: 0.3 }, y: { duration: 0 } }
          : { ...smoothSpring, visualDuration: 0.9, delay }
      }
    >
      {children}
    </motion.span>
  );
}

/**
 * "Small parts, finely made." The words rise in one after another, then the
 * gold full stop drops in, like the dot in the logo.
 */
export function HeroTitle() {
  const reducedMotion = useReducedMotion();
  return (
    <h1 className="font-display-soft text-[clamp(3rem,7.5vw,6.5rem)] leading-[0.9] tracking-[-0.045em]">
      <Word delay={0.05}>Small</Word> <Word delay={0.12}>parts,</Word> <br />
      <em className="font-display-wonk">
        <Word delay={0.22}>finely</Word> <Word delay={0.3}>made</Word>
      </em>
      <motion.span
        className="inline-block text-butterui-accent-fill"
        initial={{
          opacity: 0,
          y: `${-0.6 * MOTION_INTENSITY}em`,
        }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          reducedMotion
            ? { opacity: { duration: 0.3 }, y: { duration: 0 } }
            : { ...butterSpring, delay: 0.75 }
        }
      >
        .
      </motion.span>
    </h1>
  );
}
