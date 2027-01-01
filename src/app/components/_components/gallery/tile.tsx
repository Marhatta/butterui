"use client";

import { ArrowRight } from "lucide-react";
import { useInView } from "motion/react";
import Link from "next/link";
import { Fragment, useRef } from "react";
import { cn } from "@/lib/utils";
import type { Entry } from "../catalog";
import { highlight } from "../search/search";

/**
 * One component, live. A click anywhere opens its page, except on the controls
 * in the preview, which work right on the tile.
 */
export function Tile({
  name,
  href,
  line,
  Preview,
  Scene,
  scale = 1,
  terms = [],
}: Entry & { terms?: string[] }) {
  const ref = useRef<HTMLFieldSetElement>(null);
  // The component is only alive while its tile is near the screen. Scrolled
  // away, it is removed, so its timers stop.
  const near = useInView(ref, { margin: "200px" });

  return (
    // `isolate` keeps the preview's `z-10` inside the tile. Without it, previews
    // would scroll over the filter bar.
    <li className="group relative isolate min-w-0">
      <div>
        <fieldset
          ref={ref}
          aria-label={`${name} live preview`}
          className="relative m-0 h-80 min-w-0 overflow-clip rounded-2xl bg-linear-to-b from-[color-mix(in_oklab,var(--butterui-accent-fill)_5%,var(--butterui-background))] to-[color-mix(in_oklab,var(--butterui-accent-fill)_11%,var(--butterui-background))] p-0"
        >
          {near && (
            <div
              // Made bigger by as much as the scale shrinks it, so the scene
              // always fills the tile.
              style={{
                scale,
                width: `${100 / scale}%`,
                height: `${100 / scale}%`,
              }}
              className={cn(
                "absolute top-0 left-0 z-10 origin-top-left",
                // Clicks go through the preview to the link below, but not on
                // controls. The dock follows the pointer between its icons too.
                "pointer-events-none",
                "[&_:is(a,button,input,textarea,select,label,[role=toolbar])]:pointer-events-auto",
              )}
            >
              <Scene>
                <Preview />
              </Scene>
            </div>
          )}
          {/* The edge, drawn over the windows that run into it. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-2xl inset-ring inset-ring-butterui-border transition-shadow group-hover:inset-ring-butterui-muted motion-reduce:transition-none"
          />
        </fieldset>
      </div>
      <div className="px-1 pt-4">
        <h2 className="font-semibold">
          {/* `after:` stretches the link over the whole tile. */}
          <Link
            href={href}
            className="-m-1 flex items-center gap-1.5 rounded-md p-1 outline-none after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2"
          >
            <span className="min-w-0 truncate">
              <Marked text={name} terms={terms} />
            </span>
            <ArrowRight
              aria-hidden="true"
              className="ml-auto size-4 shrink-0 text-butterui-muted transition group-hover:translate-x-0.5 group-hover:text-butterui-foreground motion-reduce:transition-none"
            />
          </Link>
        </h2>
        <p className="mt-1 text-butterui-muted text-sm">
          <Marked text={line} terms={terms} />
        </p>
      </div>
    </li>
  );
}

/** Some text with the parts that were searched for marked. */
function Marked({ text, terms }: { text: string; terms: string[] }) {
  let at = 0;
  return highlight(text, terms).map((part) => {
    const key = at;
    at += part.text.length;
    return part.match ? (
      <mark
        key={key}
        className="rounded-xs bg-butterui-accent-fill/30 text-inherit"
      >
        {part.text}
      </mark>
    ) : (
      <Fragment key={key}>{part.text}</Fragment>
    );
  });
}
