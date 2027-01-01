"use client";

import { useEffect, useState } from "react";
import {
  type ChangelogStatus,
  ChangelogWidget,
} from "@/components/changelog-widget/changelog-widget";
import { ExampleFrame } from "./parts/example-frame";
import { sampleEntries } from "./parts/sample-entries";

/** Loading fails the first time. Retry works. */
export default function ChangelogStatuses() {
  const [status, setStatus] = useState<ChangelogStatus>("error");
  const [lastSeenId, setLastSeenId] = useState("calendar");

  // Stands in for your request.
  useEffect(() => {
    if (status !== "pending") return;
    const timer = setTimeout(() => setStatus("success"), 1500);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <ExampleFrame
      title="Notes"
      widget={
        <ChangelogWidget
          entries={status === "success" ? sampleEntries : []}
          status={status}
          onRetry={() => setStatus("pending")}
          lastSeenId={lastSeenId}
          onSeen={setLastSeenId}
          onLinkClick={(_href, event) => event.preventDefault()}
        />
      }
    >
      <p className="text-butterui-muted">Open it, then press Retry.</p>
    </ExampleFrame>
  );
}
