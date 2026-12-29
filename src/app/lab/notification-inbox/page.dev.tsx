import NotificationActions from "@/components/notification-inbox/examples/actions";
import NotificationBadges from "@/components/notification-inbox/examples/badge";
import NotificationDemo from "@/components/notification-inbox/examples/demo";
import NotificationWithFooter from "@/components/notification-inbox/examples/footer";
import NotificationLoadOlder from "@/components/notification-inbox/examples/load-older";
import NotificationSound from "@/components/notification-inbox/examples/sound";
import NotificationStatuses from "@/components/notification-inbox/examples/statuses";
import { ScenarioGrid } from "../scenario-grid";
import { SCENARIOS } from "./scenarios";

// The same files the docs page shows under "Examples".
const EXAMPLES = [
  { title: "Loading and errors", Example: NotificationStatuses },
  { title: "Buttons in a row", Example: NotificationActions },
  { title: "Load older", Example: NotificationLoadOlder },
  { title: "Links at the bottom", Example: NotificationWithFooter },
  { title: "Badge", Example: NotificationBadges },
  { title: "Play a sound", Example: NotificationSound },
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
