"use client";

import {
  CircleXIcon,
  GitMergeIcon,
  GitPullRequestIcon,
  MessageSquareIcon,
} from "lucide-react";
import { useState } from "react";
import { NotificationInbox } from "@/components/notification-inbox/notification-inbox";
import { ExampleFrame } from "./parts/example-frame";
import { hoursAgo } from "./parts/sample-notifications";
import { useFakeInbox } from "./parts/use-fake-inbox";

const START = () => [
  {
    id: "checks",
    title: "Checks failed on Add dark mode",
    detail: "lint and test need a look",
    date: hoursAgo(0.3),
    href: "/pulls/128",
    icon: <CircleXIcon className="text-butterui-danger" />,
  },
  {
    id: "review",
    title: "Jonas asked for your review",
    detail: "Speed up the search page",
    date: hoursAgo(1.2),
    href: "/pulls/127",
    icon: <GitPullRequestIcon />,
  },
  {
    id: "reply",
    title: "Priya replied to your comment",
    detail: "Good catch, I moved it to its own file. Want to look again?",
    date: hoursAgo(26),
    href: "/pulls/119",
    icon: <MessageSquareIcon />,
  },
  {
    id: "merged",
    title: "Fix the login redirect was merged",
    date: hoursAgo(50),
    href: "/pulls/115",
    read: true,
    icon: <GitMergeIcon className="text-butterui-success" />,
  },
];

/** Rows are links, opened with the app's own router. */
export default function NotificationCodeReview() {
  const inbox = useFakeInbox(START);
  const [page, setPage] = useState("/pulls");

  return (
    <ExampleFrame
      title="Pull requests"
      bell={
        <NotificationInbox
          notifications={inbox.notifications}
          onReadChange={inbox.setRead}
          onRemovedChange={inbox.setRemoved}
          onNotificationClick={({ href }, event) => {
            // Leaves Ctrl and Cmd presses alone, so they open a new tab.
            if (!href || event.metaKey || event.ctrlKey) return;
            event.preventDefault();
            // Your router goes here, such as router.push(href).
            setPage(href);
          }}
        />
      }
    >
      <p className="text-butterui-muted">
        You're on <span className="text-butterui-foreground">{page}</span>
      </p>
    </ExampleFrame>
  );
}
