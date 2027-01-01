"use client";

import { useState } from "react";
import { ChangelogWidget } from "@/components/changelog-widget/changelog-widget";
import { ExampleButton } from "./parts/example-button";
import { ExampleFrame } from "./parts/example-frame";
import { nextEntry, sampleEntries } from "./parts/sample-entries";

const entries = [{ ...nextEntry, autoOpen: true }, ...sampleEntries];

/** Opens by itself, once, when people come back after big news. */
export default function ChangelogAutoOpen() {
  const [lastSeenId, setLastSeenId] = useState(nextEntry.id);
  // A new key starts the widget again, like a new visit does.
  const [visit, setVisit] = useState(1);

  return (
    <ExampleFrame
      title="Notes"
      widget={
        <ChangelogWidget
          key={visit}
          entries={entries}
          lastSeenId={lastSeenId}
          onSeen={setLastSeenId}
          onLinkClick={(_href, event) => event.preventDefault()}
        />
      }
    >
      <p className="text-butterui-muted">It opens after one second.</p>
      <ExampleButton
        onClick={() => {
          setLastSeenId("dark-mode");
          setVisit(visit + 1);
        }}
      >
        Come back after big news
      </ExampleButton>
    </ExampleFrame>
  );
}
