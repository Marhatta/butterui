"use client";

import { NotificationInbox } from "@/components/notification-inbox/notification-inbox";
import { ExampleButton, ExampleFrame } from "./parts/example-frame";
import {
  newNotification,
  sampleNotifications,
} from "./parts/sample-notifications";
import { useFakeInbox } from "./parts/use-fake-inbox";

/** A new one goes to the start of the list. */
export default function NotificationNew() {
  const inbox = useFakeInbox(sampleNotifications);

  return (
    <ExampleFrame
      title="Acme"
      bell={
        <NotificationInbox
          notifications={inbox.notifications}
          onReadChange={inbox.setRead}
        />
      }
    >
      <ExampleButton onClick={() => inbox.add(newNotification())}>
        Send a notification
      </ExampleButton>
    </ExampleFrame>
  );
}
