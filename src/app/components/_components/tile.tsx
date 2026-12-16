"use client";

import { ArrowRight } from "lucide-react";
import { useInView } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import type { Entry } from "./catalog";

/** A still look at one component. The whole tile opens its docs page. */
export function Tile({
  name,
  href,
  line,
  Preview,
  heading: Heading,
}: Entry & { heading: "h2" | "h3" }) {
  const ref = useRef<HTMLDivElement>(null);
  // The component is only drawn once its tile is near the screen.
  const near = useInView(ref, { once: true, margin: "200px" });

  return (
    <li className="group relative flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-butterui-border bg-butterui-surface transition-colors hover:border-butterui-muted has-focus-visible:outline-2 has-focus-visible:outline-butterui-ring has-focus-visible:outline-offset-2">
      {/* The same dotted stage as the docs. A picture only: the link covers it. */}
      <div
        ref={ref}
        aria-hidden="true"
        inert
        className="grid h-80 place-items-center border-butterui-border border-b bg-butterui-background bg-[radial-gradient(var(--butterui-border)_1px,transparent_1px)] bg-size-[18px_18px] p-5"
      >
        {near && <Preview />}
      </div>
      <div className="flex-1 p-6">
        <Heading className="flex items-center justify-between gap-3 font-semibold text-lg">
          <Link
            href={href}
            className="outline-none after:absolute after:inset-0"
          >
            {name}
          </Link>
          <ArrowRight
            aria-hidden="true"
            className="size-4 text-butterui-muted transition-transform group-hover:translate-x-0.5 group-hover:text-butterui-foreground motion-reduce:transition-none"
          />
        </Heading>
        <p className="mt-1 text-butterui-muted text-sm">{line}</p>
      </div>
    </li>
  );
}
