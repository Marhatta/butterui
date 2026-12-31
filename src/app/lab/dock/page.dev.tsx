import DockAdminSidebar from "@/components/dock/examples/admin-sidebar";
import DockAppLauncher from "@/components/dock/examples/app-launcher";
import DockBadge from "@/components/dock/examples/badge";
import DockDemo from "@/components/dock/examples/demo";
import DockLinks from "@/components/dock/examples/links";
import DockMagnify from "@/components/dock/examples/magnify";
import DockPortfolio from "@/components/dock/examples/portfolio";
import DockSide from "@/components/dock/examples/side";
import DockVideoCall from "@/components/dock/examples/video-call";
import { type Scenario, ScenarioGrid } from "../scenario-grid";

// The same files the docs page shows under "Examples".
const EXAMPLES = [
  { title: "Links", Example: DockLinks },
  { title: "Badge", Example: DockBadge },
  { title: "Side", Example: DockSide },
  { title: "Magnify and reach", Example: DockMagnify },
];

// The same files the docs page shows under "Real-world examples".
const SCENARIOS: Scenario[] = [
  {
    title: "App launcher on a web desktop",
    what: "Buttons, active bars for open apps, a badge on Mail until it is opened, and a separator before Settings.",
    Example: DockAppLauncher,
  },
  {
    title: "Admin sidebar",
    what: "A column on the left: links, the current page marked, a red count badge and a gold one made with DockBadge.",
    Example: DockAdminSidebar,
  },
  {
    title: "Video call controls",
    what: "Toggles with aria-pressed, icons that change, small growth, and a red leave button.",
    Example: DockVideoCall,
  },
  {
    title: "Portfolio menu",
    what: "Only links, with only the required props.",
    Example: DockPortfolio,
  },
];

/** Development-only page that shows every dock state, the examples, then real-world uses. */
export default function DockLabPage() {
  return (
    <>
      <DockDemo />
      <div className="grid gap-6 bg-butterui-background p-6 text-butterui-foreground lg:grid-cols-2">
        {EXAMPLES.map(({ title, Example }) => (
          <section
            key={title}
            className="flex min-h-64 flex-col gap-3 rounded-2xl border border-butterui-border p-5"
          >
            <h2 className="font-medium">{title}</h2>
            <div className="flex flex-1 items-end justify-center">
              <Example />
            </div>
          </section>
        ))}
      </div>
      <ScenarioGrid scenarios={SCENARIOS} />
    </>
  );
}
