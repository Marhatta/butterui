import {
  CircleCheckIcon,
  CircleXIcon,
  CreditCardIcon,
  UserPlusIcon,
} from "lucide-react";
import type { InboxNotification } from "@/components/notification-inbox/notification-inbox";

const HOUR = 60 * 60 * 1000;
export const hoursAgo = (hours: number) => new Date(Date.now() - hours * HOUR);

/** Made-up notifications. Yours come from your server. */
export const sampleNotifications = (): InboxNotification[] => [
  {
    id: "comment",
    title: "Maya commented on Homepage",
    detail: "Love the new hero. Can we try it with a shorter headline?",
    date: hoursAgo(0.08),
    icon: "MR",
  },
  {
    id: "build",
    title: "Build failed on main",
    detail: "2 tests failed in checkout.test.ts",
    date: hoursAgo(0.6),
    icon: <CircleXIcon className="text-butterui-danger" />,
  },
  {
    id: "member",
    title: "Sam joined your team",
    date: hoursAgo(1.5),
    icon: <UserPlusIcon />,
  },
  {
    id: "deploy",
    title: "Website is live",
    detail: "Version 42 is on butterui.dev",
    date: hoursAgo(27),
    read: true,
    icon: <CircleCheckIcon className="text-butterui-success" />,
  },
  {
    id: "invoice",
    title: "Your receipt is ready",
    detail: "$24.00 for the Team plan",
    date: hoursAgo(75),
    read: true,
    icon: <CreditCardIcon />,
  },
];

const PEOPLE = ["Alex", "Priya", "Jonas", "Lena"];
let sent = 0;

/** One more, as if it just came in. */
export function newNotification(): InboxNotification {
  sent += 1;
  const name = PEOPLE[sent % PEOPLE.length] ?? "Alex";
  return {
    id: `new-${sent}`,
    title: `${name} mentioned you in Launch plan`,
    detail: "Can you take a look at this before Friday?",
    date: new Date(),
    icon: name.slice(0, 2).toUpperCase(),
  };
}
