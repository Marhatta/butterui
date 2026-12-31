"use client";

import { HeartIcon, UserPlusIcon } from "lucide-react";
import {
  NotificationAction,
  NotificationInbox,
} from "@/components/notification-inbox/notification-inbox";
import { ExampleFrame } from "./parts/example-frame";
import { hoursAgo } from "./parts/sample-notifications";
import { useFakeInbox } from "./parts/use-fake-inbox";

const START = () => [
  {
    id: "likes",
    // Your server joins many likes into one row.
    title: "Maya and 8 others liked your photo",
    date: hoursAgo(0.4),
    icon: <HeartIcon />,
  },
  {
    id: "follow",
    title: "Theo started following you",
    date: hoursAgo(3),
    icon: <UserPlusIcon />,
  },
  {
    id: "comment",
    title: "Ana wrote on your photo",
    detail:
      "Where is this? It looks so calm. We're looking for a quiet place by the sea for next summer, and this could be it.",
    date: hoursAgo(28),
    icon: "AN",
  },
];

/** Many likes in one row, and a button to follow back. */
export default function NotificationSocial() {
  const inbox = useFakeInbox(START);

  return (
    <ExampleFrame
      title="Photos"
      bell={
        <NotificationInbox
          notifications={inbox.notifications.map((one) =>
            one.id === "follow" && !one.detail
              ? {
                  ...one,
                  actions: (
                    <NotificationAction
                      onClick={() =>
                        inbox.change(["follow"], {
                          detail: "You follow each other.",
                          read: true,
                        })
                      }
                    >
                      Follow back
                    </NotificationAction>
                  ),
                }
              : one,
          )}
          onReadChange={inbox.setRead}
          onRemovedChange={inbox.setRemoved}
        />
      }
    >
      <p className="text-butterui-muted">
        Swipe a row to remove it on a phone.
      </p>
    </ExampleFrame>
  );
}
