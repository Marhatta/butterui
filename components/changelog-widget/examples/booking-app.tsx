"use client";

import { useState } from "react";
import {
  type ChangelogEntry,
  ChangelogWidget,
} from "@/components/changelog-widget/changelog-widget";
import { ExampleFrame } from "./parts/example-frame";

const updates: ChangelogEntry[] = [
  {
    id: "reminders",
    date: "2026-12-29",
    title: "Guests get a reminder by text",
    body: "We send it the day before. You can turn it off for each room.",
  },
  {
    id: "two-calendars",
    date: "2026-12-15",
    title: "Two calendars side by side",
  },
];

/** A few short lines, with no pictures or links. */
export default function ChangelogBookingApp() {
  const [lastSeenId, setLastSeenId] = useState("two-calendars");

  return (
    <ExampleFrame
      title="Seaside rooms"
      widget={
        <ChangelogWidget
          entries={updates}
          lastSeenId={lastSeenId}
          onSeen={setLastSeenId}
        />
      }
    >
      <p className="text-butterui-muted">Three guests arrive today.</p>
    </ExampleFrame>
  );
}
