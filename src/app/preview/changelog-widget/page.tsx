"use client";

import { useState } from "react";
import { ChangelogWidget } from "@/components/changelog-widget/changelog-widget";
import { ExampleButton } from "@/components/changelog-widget/examples/parts/example-button";
import {
  nextEntry,
  sampleEntries,
} from "@/components/changelog-widget/examples/parts/sample-entries";

/** The first example of the docs page, as an app that fills the screen. */
export default function ChangelogWidgetPreviewPage() {
  const [hasShipped, setHasShipped] = useState(false);
  const [lastSeenId, setLastSeenId] = useState("faster-search");

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between border-butterui-border border-b ps-5 pe-2">
        <h1 className="font-semibold text-lg">Notes</h1>
        <ChangelogWidget
          entries={hasShipped ? [nextEntry, ...sampleEntries] : sampleEntries}
          lastSeenId={lastSeenId}
          onSeen={setLastSeenId}
          changelogHref="/changelog"
          onLinkClick={(_href, event) => event.preventDefault()}
        />
      </header>
      <main className="flex flex-1 flex-col gap-3 p-5 text-sm">
        {/* Grey shapes in place of the app's own content. */}
        <div aria-hidden className="flex flex-col gap-3">
          <div className="h-24 rounded-2xl bg-butterui-raised" />
          <div className="h-32 rounded-2xl bg-butterui-raised" />
          <div className="h-24 rounded-2xl bg-butterui-raised" />
        </div>
        <div className="mt-auto mb-4 flex justify-center">
          <ExampleButton
            onClick={() => {
              setHasShipped(!hasShipped);
              // Starts over with nothing new.
              if (hasShipped) setLastSeenId("dark-mode");
            }}
          >
            {hasShipped ? "Take it back" : "Ship an update"}
          </ExampleButton>
        </div>
      </main>
    </div>
  );
}
