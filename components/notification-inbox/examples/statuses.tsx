"use client";

import { useEffect, useState } from "react";
import {
  type InboxStatus,
  NotificationInbox,
} from "@/components/notification-inbox/notification-inbox";
import { ExampleFrame } from "./parts/example-frame";
import { sampleNotifications } from "./parts/sample-notifications";
import { useFakeInbox } from "./parts/use-fake-inbox";

/** Loading fails the first time. Retry works. */
export default function NotificationStatuses() {
  const inbox = useFakeInbox(sampleNotifications);
  const [status, setStatus] = useState<InboxStatus>("error");

  // Stands in for your request.
  useEffect(() => {
    if (status !== "pending") return;
    const timer = setTimeout(() => setStatus("success"), 1500);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <ExampleFrame
      title="Acme"
      bell={
        <NotificationInbox
          notifications={status === "success" ? inbox.notifications : []}
          status={status}
          onRetry={() => setStatus("pending")}
          onReadChange={inbox.setRead}
        />
      }
    >
      <p className="text-butterui-muted">Open the bell, then press Retry.</p>
    </ExampleFrame>
  );
}
