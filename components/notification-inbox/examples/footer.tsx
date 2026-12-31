"use client";

import { useState } from "react";
import { NotificationInbox } from "@/components/notification-inbox/notification-inbox";
import { ExampleFrame } from "./parts/example-frame";
import { sampleNotifications } from "./parts/sample-notifications";
import { useFakeInbox } from "./parts/use-fake-inbox";

/** Links that are always at the bottom of the panel. */
export default function NotificationWithFooter() {
  const inbox = useFakeInbox(sampleNotifications);
  const [page, setPage] = useState("Home");

  const link = (name: string, href: string) => (
    <a
      href={href}
      onClick={(event) => {
        // Your router goes here, such as router.push(href).
        event.preventDefault();
        setPage(name);
      }}
      className="flex min-h-11 items-center rounded-md px-2 font-medium text-butterui-accent hover:underline focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:-outline-offset-2"
    >
      {name}
    </a>
  );

  return (
    <ExampleFrame
      title="Acme"
      bell={
        <NotificationInbox
          notifications={inbox.notifications}
          onReadChange={inbox.setRead}
          onRemovedChange={inbox.setRemoved}
          footer={
            <>
              {link("See all", "/notifications")}
              {link("Settings", "/settings/notifications")}
            </>
          }
        />
      }
    >
      <p className="text-butterui-muted">
        You're on <span className="text-butterui-foreground">{page}</span>
      </p>
    </ExampleFrame>
  );
}
