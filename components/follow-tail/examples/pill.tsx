"use client";

import { useState } from "react";
import {
  FollowTail,
  FollowTailContent,
  FollowTailPill,
} from "@/components/follow-tail/follow-tail";

export default function FollowTailOwnPill() {
  const [count, setCount] = useState(20);
  const notes = Array.from({ length: count }, (_, index) => index + 1);

  return (
    <div className="grid w-full max-w-xs gap-3 text-butterui-foreground text-sm">
      <div className="overflow-hidden rounded-xl border border-butterui-border bg-butterui-surface">
        <FollowTail
          aria-label="Notes"
          defaultFollowing={false}
          pill={<FollowTailPill className="rounded-(--butterui-radius)" />}
          className="h-48 bg-butterui-surface"
        >
          <FollowTailContent className="flex flex-col gap-2 p-4">
            {notes.map((note) => (
              <p key={note}>Note {note}</p>
            ))}
          </FollowTailContent>
        </FollowTail>
      </div>
      <button
        type="button"
        onClick={() => setCount(count + 1)}
        className="min-h-11 cursor-pointer rounded-(--butterui-radius) border border-butterui-border bg-butterui-surface px-4 font-medium focus-visible:outline-2 focus-visible:outline-butterui-ring"
      >
        Add a note
      </button>
    </div>
  );
}
