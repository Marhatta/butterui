"use client";

import { useState } from "react";
import { ExampleButton } from "@/components/notification-inbox/examples/parts/example-frame";
import {
  newNotification,
  sampleNotifications,
} from "@/components/notification-inbox/examples/parts/sample-notifications";
import { useFakeInbox } from "@/components/notification-inbox/examples/parts/use-fake-inbox";
import {
  type InboxNotification,
  NotificationInbox,
} from "@/components/notification-inbox/notification-inbox";

/** The first example of the docs page, as an app that fills the screen. */
export default function NotificationInboxPreviewPage() {
  const inbox = useFakeInbox(sampleNotifications);
  // The notification people pressed.
  const [opened, setOpened] = useState<InboxNotification | null>(null);

  return (
    // A laptop has no touch screen, so this turns on what a phone shows: the
    // row's buttons, always there and easy to tap.
    <div className="flex flex-1 flex-col [&_time+div]:opacity-100! [&_time+div_button]:h-11!">
      <header className="flex h-14 shrink-0 items-center justify-between border-butterui-border border-b ps-5 pe-3">
        <h1 className="font-semibold text-lg">Acme</h1>
        <NotificationInbox
          notifications={inbox.notifications}
          onReadChange={inbox.setRead}
          onRemovedChange={inbox.setRemoved}
          onNotificationClick={(notification) => setOpened(notification)}
        />
      </header>
      <main className="flex flex-1 flex-col gap-3 p-5 text-sm">
        {opened && (
          <div className="mb-2 flex flex-col gap-1">
            <h2 className="font-semibold text-xl">{opened.title}</h2>
            <p className="text-butterui-muted">{opened.detail}</p>
          </div>
        )}
        {/* Grey shapes in place of the app's own content. */}
        <div aria-hidden className="flex flex-col gap-3">
          <div className="h-32 rounded-2xl bg-butterui-raised" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-24 rounded-2xl bg-butterui-raised" />
            <div className="h-24 rounded-2xl bg-butterui-raised" />
          </div>
          <div className="h-16 rounded-2xl bg-butterui-raised" />
          <div className="h-16 rounded-2xl bg-butterui-raised" />
        </div>
        <div className="mt-auto mb-4 flex justify-center">
          <ExampleButton
            onClick={() =>
              opened ? setOpened(null) : inbox.add(newNotification())
            }
          >
            {opened ? "Back" : "Send a notification"}
          </ExampleButton>
        </div>
      </main>
    </div>
  );
}
