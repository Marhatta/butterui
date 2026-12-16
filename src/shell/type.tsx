"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * The gold full stop that ends a heading, like the dot in the logo. It drops in
 * the same way, once, when the heading comes into view.
 */
export function Dot() {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  // The server draws the dot in place, so it is there without JavaScript.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <span
      ref={ref}
      className={cn(
        "inline-block text-butterui-accent-fill",
        ready && !seen && "motion-safe:opacity-0",
        seen && "butterui-dot",
      )}
    >
      .
    </span>
  );
}
