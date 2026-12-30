"use client";

import { useInView } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * Starts the CSS animations inside it once, when people get to it, through
 * `data-show`. Before JavaScript loads, everything simply shows.
 */
export function PlayOnce({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  // A set distance into the screen, not a share of the box: a box taller than
  // the screen would never show half of itself.
  const seen = useInView(box, { once: true, margin: "0px 0px -30% 0px" });
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <div
      ref={box}
      data-show={ready ? (seen ? "play" : "wait") : undefined}
      className={className}
    >
      {children}
    </div>
  );
}
