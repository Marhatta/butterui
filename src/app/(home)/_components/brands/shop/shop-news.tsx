import { BanknoteIcon, ShoppingBagIcon, StarIcon } from "lucide-react";
import type { InboxNotification } from "@/components/notification-inbox/notification-inbox";

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000);

/** What happened in the shop. */
export const shopNews = (): InboxNotification[] => [
  {
    id: "order",
    title: "New order from Maya",
    detail: "2 bags of House blend, $36.00.",
    date: hoursAgo(0.3),
    icon: <ShoppingBagIcon />,
  },
  {
    id: "review",
    title: "New review with 5 stars",
    detail: "“The whole kitchen smells good now.”",
    date: hoursAgo(2),
    icon: <StarIcon />,
  },
  {
    id: "payout",
    title: "$412.50 is on its way to your bank",
    date: hoursAgo(26),
    read: true,
    icon: <BanknoteIcon />,
  },
];
