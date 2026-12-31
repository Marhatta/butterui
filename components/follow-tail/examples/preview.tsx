"use client";

import {
  FollowTail,
  FollowTailContent,
} from "@/components/follow-tail/follow-tail";
import { AgentStep } from "./parts/agent-step";
import { useFakeRun } from "./parts/use-fake-run";

/** An AI agent at work, with rows of every kind: text, steps and code. */
export default function FollowTailPreview() {
  // Stands in for updates from your server.
  const { rows, running, skip, restart } = useFakeRun();

  return (
    <div className="w-full max-w-lg overflow-hidden rounded-xl border border-butterui-border bg-butterui-surface text-butterui-foreground text-sm shadow-lg">
      <div className="flex min-h-12 items-center justify-between gap-3 border-butterui-border border-b ps-4">
        <span className="truncate font-medium">Fix the checkout test</span>
        <button
          type="button"
          onClick={running ? skip : restart}
          className="min-h-11 shrink-0 cursor-pointer px-4 text-butterui-muted hover:text-butterui-foreground focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:-outline-offset-2"
        >
          {running ? "Skip" : "Run again"}
        </button>
      </div>
      <FollowTail
        aria-label="Agent run"
        divider
        className="h-80 bg-butterui-surface"
      >
        <FollowTailContent
          aria-busy={running}
          className="flex flex-col gap-4 p-4 leading-6"
        >
          <p className="max-w-[85%] self-end rounded-2xl bg-butterui-raised px-4 py-2">
            The checkout test fails on my machine. Can you fix it?
          </p>
          {rows.map((row) =>
            row.type === "text" ? (
              <p key={row.id}>{row.text}</p>
            ) : (
              <AgentStep
                key={row.id}
                step={row}
                // The pill says "1 error" and goes there first.
                data-important={
                  row.failed && !row.running ? "error" : undefined
                }
              />
            ),
          )}
        </FollowTailContent>
      </FollowTail>
    </div>
  );
}
