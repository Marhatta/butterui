"use client";

import { useState } from "react";
import {
  type LoadMoreStatus,
  NotificationInbox,
} from "@/components/notification-inbox/notification-inbox";
import { ExampleFrame } from "./parts/example-frame";
import { hoursAgo } from "./parts/sample-notifications";
import { useFakeInbox } from "./parts/use-fake-inbox";

const PAGE = 8;
const LAST = 24;

const page = (first: number) =>
  Array.from({ length: PAGE }, (_, index) => ({
    id: `order-${first + index}`,
    title: `Order #${1200 - first - index} was paid`,
    date: hoursAgo((first + index) * 5),
    read: first + index > 2,
  }));

/** Loads eight at a time. The second try fails, to show what that looks like. */
export default function NotificationLoadOlder() {
  const inbox = useFakeInbox(() => page(0));
  const [status, setStatus] = useState<LoadMoreStatus>("idle");
  const loaded = inbox.notifications.length;

  function loadOlder() {
    const fails = loaded === PAGE * 2 && status !== "error";
    setStatus("pending");
    // Stands in for your request.
    setTimeout(() => {
      if (!fails) inbox.addOlder(page(loaded));
      setStatus(fails ? "error" : "idle");
    }, 1000);
  }

  return (
    <ExampleFrame
      title="Orders"
      bell={
        <NotificationInbox
          notifications={inbox.notifications}
          onReadChange={inbox.setRead}
          onLoadMore={loaded < LAST ? loadOlder : undefined}
          loadMoreStatus={status}
        />
      }
    >
      <p className="text-butterui-muted">{loaded} of 24 loaded</p>
    </ExampleFrame>
  );
}
