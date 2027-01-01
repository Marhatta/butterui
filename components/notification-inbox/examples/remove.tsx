"use client";

import { NotificationInbox } from "@/components/notification-inbox/notification-inbox";
import { ExampleFrame } from "./parts/example-frame";
import { sampleNotifications } from "./parts/sample-notifications";
import { useFakeInbox } from "./parts/use-fake-inbox";

/** Rows people can remove and bring back. */
export default function NotificationRemove() {
  const inbox = useFakeInbox(sampleNotifications);

  return (
    <ExampleFrame
      title="Acme"
      bell={
        <NotificationInbox
          notifications={inbox.notifications}
          onReadChange={inbox.setRead}
          onRemovedChange={inbox.setRemoved}
        />
      }
    >
      <p className="text-butterui-muted">Open the bell, then remove a row.</p>
    </ExampleFrame>
  );
}
