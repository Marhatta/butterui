"use client";

import { useEffect, useState } from "react";
import {
  FollowTail,
  FollowTailContent,
} from "@/components/follow-tail/follow-tail";

const ANSWER = `Start with the bread. A thick slice of sourdough holds its shape and stays soft in the middle.

Toast it until the edges are deep brown. Let it rest for half a minute, so the steam doesn't make it soggy.

Take the butter out of the fridge early. At room temperature it spreads without tearing the bread.

Spread it all the way to the edges, then add a pinch of flaky salt. The salt makes the butter taste sweeter.

Eat it right away. Toast is at its best in the first two minutes.

If you make it for a group, keep the slices in a warm oven, side by side. Stacked toast goes soft.`;

// Splits after each space, so every word keeps the space behind it.
const WORDS = ANSWER.split(/(?<=\s)/);

/** An AI answer that arrives word by word, and stays at its start. */
export default function FollowTailAiAnswer() {
  const [shown, setShown] = useState(0);
  const writing = shown < WORDS.length;

  useEffect(() => {
    if (!writing) return;
    const timer = setTimeout(() => setShown(shown + 1), 60);
    return () => clearTimeout(timer);
  }, [shown, writing]);

  return (
    <div className="grid w-full max-w-sm gap-2 text-butterui-foreground text-sm">
      <div className="overflow-hidden rounded-xl border border-butterui-border bg-butterui-surface">
        <FollowTail
          aria-label="Conversation"
          stopAtLongRows
          className="h-64 bg-butterui-surface"
        >
          {/* While `aria-busy` is on, screen readers wait for the whole answer. */}
          <FollowTailContent
            aria-busy={writing}
            className="flex flex-col gap-4 p-4 leading-6"
          >
            <p className="self-end rounded-2xl bg-butterui-raised px-3 py-2">
              How do I make perfect toast?
            </p>
            <p className="whitespace-pre-wrap">
              {WORDS.slice(0, shown).join("")}
            </p>
          </FollowTailContent>
        </FollowTail>
      </div>
      <button
        type="button"
        onClick={() => setShown(0)}
        className="min-h-11 cursor-pointer justify-self-start rounded-(--butterui-radius) px-3 text-butterui-muted hover:text-butterui-foreground focus-visible:outline-2 focus-visible:outline-butterui-ring"
      >
        Ask again
      </button>
    </div>
  );
}
