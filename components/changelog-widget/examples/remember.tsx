"use client";

import { useEffect, useState } from "react";
import { ChangelogWidget } from "@/components/changelog-widget/changelog-widget";
import { ExampleButton } from "./parts/example-button";
import { ExampleFrame } from "./parts/example-frame";
import { sampleEntries } from "./parts/sample-entries";

const KEY = "changelog-example-last-seen";
const newestId = sampleEntries[0]?.id;

/** Remembers what people saw in this browser. Reload the page to try it. */
export default function ChangelogRemember() {
  // Nothing is new until the browser has been asked, so the dot never flashes.
  const [lastSeenId, setLastSeenId] = useState(newestId);

  useEffect(() => {
    try {
      setLastSeenId(localStorage.getItem(KEY) ?? undefined);
    } catch {
      // Storage is turned off, so there's no dot.
    }
  }, []);

  function markSeen(id: string) {
    setLastSeenId(id);
    try {
      localStorage.setItem(KEY, id);
    } catch {
      // It comes back on the next visit.
    }
  }

  function forget() {
    setLastSeenId(undefined);
    try {
      localStorage.removeItem(KEY);
    } catch {
      // Nothing was saved.
    }
  }

  return (
    <ExampleFrame
      title="Notes"
      widget={
        <ChangelogWidget
          entries={sampleEntries}
          lastSeenId={lastSeenId}
          onSeen={markSeen}
          onLinkClick={(_href, event) => event.preventDefault()}
        />
      }
    >
      <p className="text-butterui-muted">
        Open and close it, then reload this page.
      </p>
      <ExampleButton onClick={forget}>Forget what I saw</ExampleButton>
    </ExampleFrame>
  );
}
