import ChangelogAutoOpen from "@/components/changelog-widget/examples/auto-open";
import ChangelogBookingApp from "@/components/changelog-widget/examples/booking-app";
import ChangelogButtonAndDot from "@/components/changelog-widget/examples/button-and-dot";
import ChangelogDemo from "@/components/changelog-widget/examples/demo";
import ChangelogDeveloperTool from "@/components/changelog-widget/examples/developer-tool";
import ChangelogFullPage from "@/components/changelog-widget/examples/full-page";
import ChangelogOpenFromApp from "@/components/changelog-widget/examples/open-from-app";
import ChangelogPreview from "@/components/changelog-widget/examples/preview";
import ChangelogRemember from "@/components/changelog-widget/examples/remember";
import ChangelogStatuses from "@/components/changelog-widget/examples/statuses";
import ChangelogTags from "@/components/changelog-widget/examples/tags";
import { type Scenario, ScenarioGrid } from "../scenario-grid";

// The same files the docs page shows under "Examples".
const EXAMPLES = [
  { title: "The full page", Example: ChangelogFullPage },
  { title: "Remember what people saw", Example: ChangelogRemember },
  { title: "Loading and errors", Example: ChangelogStatuses },
  { title: "Tags", Example: ChangelogTags },
  { title: "Open by itself for big news", Example: ChangelogAutoOpen },
  { title: "The button and the dot", Example: ChangelogButtonAndDot },
  { title: "Open it from your app", Example: ChangelogOpenFromApp },
];

// The same files the docs page shows, at the top and under "Real-world examples".
const SCENARIOS: Scenario[] = [
  {
    title: "Notes app",
    what: "Pictures and links. Ship an update to see the dot come back.",
    Example: ChangelogPreview,
  },
  {
    title: "Developer tool",
    what: "Release notes at the bottom of a sidebar, with code and lists.",
    Example: ChangelogDeveloperTool,
  },
  {
    title: "Booking app",
    what: "A few short lines, with no pictures or links.",
    Example: ChangelogBookingApp,
  },
];

/** Development-only page that shows every widget state, the examples, then real-world uses. */
export default function ChangelogWidgetLabPage() {
  return (
    <>
      <ChangelogDemo />
      <div className="grid gap-6 bg-butterui-background p-6 text-butterui-foreground lg:grid-cols-2">
        {EXAMPLES.map(({ title, Example }) => (
          <section
            key={title}
            className="flex min-w-0 flex-col gap-3 rounded-2xl border border-butterui-border p-5"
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
