"use client";

import { useInView } from "motion/react";
import { type ComponentProps, useRef } from "react";

/**
 * A picture that plays its CSS animation once, when it first scrolls into view.
 * It is decoration, hidden from screen readers.
 */
export function Play(props: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });

  return <div ref={ref} aria-hidden="true" data-play={seen} {...props} />;
}
