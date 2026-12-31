"use client";

import { NotificationInbox } from "@/components/notification-inbox/notification-inbox";
import { ExampleFrame } from "./parts/example-frame";
import { hoursAgo } from "./parts/sample-notifications";
import { useFakeInbox } from "./parts/use-fake-inbox";

const START = () => [
  {
    id: "out",
    title: "Your order is out for delivery",
    detail: "It should arrive between 2 and 4 PM.",
    date: hoursAgo(0.5),
  },
  {
    id: "stock",
    title: "The oak side table is back in stock",
    date: hoursAgo(30),
  },
  {
    id: "refund",
    title: "We sent your refund",
    detail: "$18.00 will be on your card in 3 to 5 days.",
    date: hoursAgo(100),
    read: true,
  },
];

/** Only the required props, and no icons. */
export default function NotificationShopOrders() {
  const inbox = useFakeInbox(START);

  return (
    <ExampleFrame
      title="Corner Shop"
      bell={
        <NotificationInbox
          notifications={inbox.notifications}
          onReadChange={inbox.setRead}
        />
      }
    >
      <p className="text-butterui-muted">Your basket is empty.</p>
    </ExampleFrame>
  );
}
