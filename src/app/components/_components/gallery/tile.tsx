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
  category,
  Preview,
  scale,
  isTall = false,
  terms = [],
}: Entry & { terms?: string[] }) {
  const ref = useRef<HTMLFieldSetElement>(null);
  // The component is only alive while its tile is near the screen. Scrolled
  // away, it is removed, so its timers stop.
  const near = useInView(ref, { margin: "200px" });

  return (
    // `isolate` keeps the preview's `z-10` inside the card. Without it, previews
    // would scroll over the filter bar.
    <li className="group relative isolate flex min-w-0 flex-col overflow-hidden rounded-2xl border border-butterui-border bg-butterui-surface transition-colors hover:border-butterui-muted">
      <div>
        {/* The same dotted stage as the docs. */}
        <fieldset
          ref={ref}
          aria-label={`${name} live preview`}
          className="m-0 h-44 min-w-0 overflow-hidden border-butterui-border border-b bg-[color-mix(in_oklab,var(--butterui-border)_38%,var(--butterui-background))] bg-[radial-gradient(var(--butterui-border)_1px,transparent_1px)] bg-size-[18px_18px] p-0"
        >
          {/*
            A fieldset cannot center its content, so a plain box does it. The
            single row and column keep a preview that is bigger than the box
            centered.
          */}
          <div
            className={cn(
              "grid h-full grid-cols-1 grid-rows-1 place-items-center p-3",
              // Clicks go through the preview to the link below, but not on
              // controls. The dock follows the pointer between its icons too.
              "pointer-events-none relative z-10",
              "[&_:is(a,button,input,textarea,select,label,[role=toolbar])]:pointer-events-auto",
            )}
          >
            {near && (
              <div
                // Extra width that the scale takes away again, so the preview
                // has the room it has in the docs.
                style={scale ? { scale, width: `${100 / scale}%` } : undefined}
                className={
                  scale
                    ? cn(
                        "grid justify-items-center",
                        isTall && "origin-top self-start",
                      )
                    : undefined
                }
              >
                <Preview />
              </div>
            )}
          </div>
        </fieldset>
      </div>
      <div className="px-4 py-3">
        <h2 className="font-semibold">
          {/* `after:` stretches the link over the whole card. */}
          <Link
            href={href}
            className="-m-1 flex items-center gap-1.5 rounded-md p-1 outline-none after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2"
          >
            {/* The name gives way to the tag, so they never overlap. */}
            <span className="min-w-0 flex-1 truncate">
              <Marked text={name} terms={terms} />
            </span>
            {/* Hidden from screen readers, so the link is still just the name. */}
            <span
              aria-hidden="true"
              className="shrink-0 rounded-full border border-butterui-border px-1.5 py-0.5 font-normal text-butterui-muted text-xs"
            >
              {category}
            </span>
            <ArrowRight
              aria-hidden="true"
              className="size-4 shrink-0 text-butterui-muted transition-transform group-hover:translate-x-0.5 group-hover:text-butterui-foreground motion-reduce:transition-none"
            />
          </Link>
        </h2>
        {/*
          One line, so the cards stay short. While searching it can take two,
          so a match later in the line is still in view. The "!" is because
          the page's text-wrap rule would undo truncate.
        */}
        <p
          title={line}
          className={cn(
            "mt-0.5 text-butterui-muted text-sm",
            terms.length > 0 ? "line-clamp-2" : "truncate!",
          )}
        >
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
