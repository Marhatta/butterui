"use client";

import { ZapIcon } from "lucide-react";
import { useState } from "react";
import {
  type ChangelogEntry,
  ChangelogTag,
  ChangelogWidget,
} from "@/components/changelog-widget/changelog-widget";
import { ExampleFrame } from "./parts/example-frame";

const entries: ChangelogEntry[] = [
  {
    id: "offline",
    date: "2026-12-30",
    title: "Write without internet",
    body: "Your notes are sent when you're back online.",
    tag: <ChangelogTag className="text-butterui-accent">Feature</ChangelogTag>,
  },
  {
    id: "photos",
    date: "2026-12-22",
    title: "Photos open twice as fast",
    // Anything can be a tag, so this is a plain element with an icon.
    tag: (
      <span className="inline-flex items-center gap-1 font-medium text-butterui-success">
        <ZapIcon aria-hidden="true" className="size-3.5" />
        Faster
      </span>
    ),
  },
  {
    id: "undo",
    date: "2026-12-14",
    title: "Undo works in tables",
    tag: "Fixed",
  },
];

/** What kind of change each entry is. */
export default function ChangelogTags() {
  const [lastSeenId, setLastSeenId] = useState("photos");

  return (
    <ExampleFrame
      title="Notes"
      widget={
        <ChangelogWidget
          entries={entries}
          lastSeenId={lastSeenId}
          onSeen={setLastSeenId}
        />
      }
    >
      <p className="text-butterui-muted">Open it to see the tags.</p>
    </ExampleFrame>
  );
}
