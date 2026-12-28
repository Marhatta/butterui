"use client";

import { useEffect, useState } from "react";
import {
  FollowTail,
  FollowTailContent,
} from "@/components/follow-tail/follow-tail";

const STEPS = [
  "Compiling src/app/page.tsx",
  "Compiling src/app/layout.tsx",
  "Optimizing images",
  "Collecting page data",
  "Writing cache",
];

const WARNING = "warn: hero.png is 1.8 MB. Smaller images load faster";

const LAST = 240;
const KEEP = 100;

/** A build log that prints fast and keeps only its newest 100 lines. */
export default function FollowTailBuildLog() {
  const [last, setLast] = useState(30);
  const [following, setFollowing] = useState(true);
  const done = last >= LAST;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setLast(last + 1), 180);
    return () => clearTimeout(timer);
  }, [last, done]);

  const first = Math.max(1, last - KEEP + 1);
  const lines = Array.from(
    { length: last - first + 1 },
    (_, index) => first + index,
  );

  return (
    <div className="w-full max-w-lg overflow-hidden rounded-xl border border-butterui-border bg-butterui-surface text-butterui-foreground">
      <div className="flex min-h-11 items-center justify-between border-butterui-border border-b px-4 text-sm">
        <p className="font-medium">Build log</p>
        <p className="text-butterui-muted">
          {done ? "Finished" : following ? "Live" : "Paused"}
        </p>
      </div>
      <FollowTail
        aria-label="Build log"
        className="h-64 bg-butterui-surface"
        following={following}
        onFollowingChange={setFollowing}
      >
        {/* Lines arrive too fast to listen to, so screen readers don't read them out. */}
        <FollowTailContent
          aria-live="off"
          className="p-4 font-mono text-xs leading-5"
        >
          {lines.map((line) => {
            const isWarning = line % 40 === 0;
            return (
              <p
                key={line}
                data-important={isWarning ? "warning" : undefined}
                className={`flex gap-3 ${isWarning ? "text-butterui-accent" : ""}`}
              >
                <span className="w-8 shrink-0 select-none text-end text-butterui-muted">
                  {line}
                </span>
                <span className="min-w-0">
                  {isWarning ? WARNING : STEPS[line % STEPS.length]}
                </span>
              </p>
            );
          })}
        </FollowTailContent>
      </FollowTail>
    </div>
  );
}
