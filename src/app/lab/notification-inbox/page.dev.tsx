import NotificationActions from "@/components/notification-inbox/examples/actions";
import NotificationBadges from "@/components/notification-inbox/examples/badge";
import NotificationCodeReview from "@/components/notification-inbox/examples/code-review";
import NotificationDemo from "@/components/notification-inbox/examples/demo";
import NotificationWithFooter from "@/components/notification-inbox/examples/footer";
import NotificationLoadOlder from "@/components/notification-inbox/examples/load-older";
import NotificationPreview from "@/components/notification-inbox/examples/preview";
import NotificationShopOrders from "@/components/notification-inbox/examples/shop-orders";
import NotificationSocial from "@/components/notification-inbox/examples/social";
import NotificationSound from "@/components/notification-inbox/examples/sound";
import NotificationStatuses from "@/components/notification-inbox/examples/statuses";
import { type Scenario, ScenarioGrid } from "../scenario-grid";

// The same files the docs page shows under "Examples".
const EXAMPLES = [
  { title: "Loading and errors", Example: NotificationStatuses },
  { title: "Buttons in a row", Example: NotificationActions },
  { title: "Load older", Example: NotificationLoadOlder },
  { title: "Links at the bottom", Example: NotificationWithFooter },
  { title: "Badge", Example: NotificationBadges },
  { title: "Play a sound", Example: NotificationSound },
];

// The same files the docs page shows, at the top and under "Real-world examples".
const SCENARIOS: Scenario[] = [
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

/** Development-only page that shows every inbox state, the examples, then real-world uses. */
export default function NotificationInboxLabPage() {
  return (
    <>
      <NotificationDemo />
      <div className="grid gap-6 bg-butterui-background p-6 text-butterui-foreground lg:grid-cols-2">
        {EXAMPLES.map(({ title, Example }) => (
          <section
            key={title}
            className="flex flex-col gap-3 rounded-2xl border border-butterui-border p-5"
          >
            <h2 className="font-medium">{title}</h2>
            <Example />
          </section>
        ))}
      </div>
      <ScenarioGrid scenarios={SCENARIOS} />
    </>
  );
}
