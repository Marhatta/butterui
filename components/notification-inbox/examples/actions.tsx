"use client";

import { UserPlusIcon } from "lucide-react";
import {
  NotificationAction,
  NotificationInbox,
} from "@/components/notification-inbox/notification-inbox";
import { ExampleFrame } from "./parts/example-frame";
import { hoursAgo } from "./parts/sample-notifications";
import { useFakeInbox } from "./parts/use-fake-inbox";

/** Requests people can answer without leaving the inbox. */
export default function NotificationActions() {
  const inbox = useFakeInbox(() => [
    { id: "design", title: "Lena invited you to Design", date: hoursAgo(0.2) },
    { id: "sales", title: "Omar invited you to Sales", date: hoursAgo(2) },
  ]);

  function answer(id: string, detail: string) {
    inbox.change([id], { detail, read: true });
  }

  return (
    <ExampleFrame
      title="Teams"
      bell={
        <NotificationInbox
          notifications={inbox.notifications.map((invite) => ({
            ...invite,
            icon: <UserPlusIcon />,
            // Once there's an answer, the buttons go away.
            actions: !invite.detail && (
              <>
                <NotificationAction
                  primary
                  onClick={() => answer(invite.id, "You joined the team.")}
                >
                  Accept
                </NotificationAction>
                <NotificationAction
                  onClick={() => answer(invite.id, "You said no.")}
                >
                  Decline
                </NotificationAction>
              </>
            ),
          }))}
          onReadChange={inbox.setRead}
        />
      }
    >
      <p className="text-butterui-muted">Two teams want you to join.</p>
    </ExampleFrame>
  );
}
