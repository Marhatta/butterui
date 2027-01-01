"use client";

import { useState } from "react";
import { ChangelogWidget } from "@/components/changelog-widget/changelog-widget";
import { ExampleButton } from "./parts/example-button";
import { ExampleFrame } from "./parts/example-frame";
import { sampleEntries } from "./parts/sample-entries";

/** Opened from the page, not only from its own button. */
export default function ChangelogOpenFromApp() {
  const [isOpen, setIsOpen] = useState(false);
  const [lastSeenId, setLastSeenId] = useState("calendar");

  return (
    <ExampleFrame
      title="Notes"
      widget={
        <ChangelogWidget
          entries={sampleEntries}
          lastSeenId={lastSeenId}
          onSeen={setLastSeenId}
          onLinkClick={(_href, event) => event.preventDefault()}
          open={isOpen}
          onOpenChange={setIsOpen}
        />
      }
    >
      <p className="text-butterui-muted">Notes was updated last night.</p>
      <ExampleButton onClick={() => setIsOpen(true)}>
        See what changed
      </ExampleButton>
    </ExampleFrame>
  );
}
