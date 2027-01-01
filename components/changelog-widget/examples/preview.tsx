"use client";

import { useState } from "react";
import { ChangelogWidget } from "@/components/changelog-widget/changelog-widget";
import { ExampleButton } from "./parts/example-button";
import { ExampleFrame } from "./parts/example-frame";
import { NoteList } from "./parts/note-list";
import { nextEntry, sampleEntries } from "./parts/sample-entries";

/** The live example at the top of the docs page. */
export default function ChangelogPreview() {
  const [hasShipped, setHasShipped] = useState(false);
  // Your app saves this for each person.
  const [lastSeenId, setLastSeenId] = useState("faster-search");
  const [page, setPage] = useState("");

  return (
    <ExampleFrame
      title="Notes"
      widget={
        <ChangelogWidget
          entries={hasShipped ? [nextEntry, ...sampleEntries] : sampleEntries}
          lastSeenId={lastSeenId}
          onSeen={setLastSeenId}
          changelogHref="/changelog"
          onLinkClick={(href, event) => {
            // Your app would go to that page.
            event.preventDefault();
            setPage(href);
          }}
        />
      }
    >
      {page ? (
        <p className="text-butterui-muted">
          You opened <span className="text-butterui-foreground">{page}</span>
        </p>
      ) : (
        <NoteList />
      )}
      <ExampleButton
        onClick={() => {
          setHasShipped(!hasShipped);
          // Starts over with nothing new.
          if (hasShipped) setLastSeenId("dark-mode");
        }}
      >
        {hasShipped ? "Take it back" : "Ship an update"}
      </ExampleButton>
    </ExampleFrame>
  );
}
