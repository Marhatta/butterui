"use client";

import { useState } from "react";
import {
  type InboxNotification,
  NotificationInbox,
} from "@/components/notification-inbox/notification-inbox";
import { ExampleButton, ExampleFrame } from "./parts/example-frame";
import { ProjectTasks } from "./parts/project-tasks";
import {
  newNotification,
  sampleNotifications,
} from "./parts/sample-notifications";
import { useFakeInbox } from "./parts/use-fake-inbox";

/** The live example at the top of the docs page. */
export default function NotificationPreview() {
  // Stands in for your data and your server.
  const inbox = useFakeInbox(sampleNotifications);
  // The notification people pressed. Your app would go to its page.
  const [opened, setOpened] = useState<InboxNotification | null>(null);

  return (
    <ExampleFrame
      title="Acme"
      bell={
        <NotificationInbox
          notifications={inbox.notifications}
          onReadChange={inbox.setRead}
          onRemovedChange={inbox.setRemoved}
          onNotificationClick={(notification) => setOpened(notification)}
        />
      }
    >
      {opened ? (
        <div>
          <p className="font-medium">{opened.title}</p>
          <p className="text-butterui-muted">{opened.detail}</p>
        </div>
      ) : (
        <ProjectTasks />
      )}
      <ExampleButton
        onClick={() =>
          opened ? setOpened(null) : inbox.add(newNotification())
        }
      >
        {opened ? "Back" : "Send a notification"}
      </ExampleButton>
    </ExampleFrame>
  );
}
