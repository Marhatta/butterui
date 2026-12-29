import NotificationCodeReview from "@/components/notification-inbox/examples/code-review";
import NotificationPreview from "@/components/notification-inbox/examples/preview";
import NotificationShopOrders from "@/components/notification-inbox/examples/shop-orders";
import NotificationSocial from "@/components/notification-inbox/examples/social";
import type { Scenario } from "../scenario-grid";

// The same files the docs page shows, at the top and under "Real-world examples".
export const SCENARIOS: Scenario[] = [
  {
    title: "Team app",
    what: "Send a notification while the bell is closed, then while the list is open.",
    Example: NotificationPreview,
  },
  {
    title: "Code review",
    what: "Rows are links that open with the app's own router.",
    Example: NotificationCodeReview,
  },
  {
    title: "Social app",
    what: "Many likes in one row, a long comment, and a button to follow back.",
    Example: NotificationSocial,
  },
  {
    title: "Shop orders",
    what: "Only the required props, and no icons.",
    Example: NotificationShopOrders,
  },
];
