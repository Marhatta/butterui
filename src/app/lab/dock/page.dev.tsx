import DockBadge from "@/components/dock/examples/badge";
import DockDemo from "@/components/dock/examples/demo";
import DockLinks from "@/components/dock/examples/links";
import DockMagnify from "@/components/dock/examples/magnify";
import DockSide from "@/components/dock/examples/side";
import { ScenarioGrid } from "../scenario-grid";
import { SCENARIOS } from "./scenarios";

// The same files the docs page shows under "Examples".
const EXAMPLES = [
  { title: "Links", Example: DockLinks },
  { title: "Badge", Example: DockBadge },
  { title: "Side", Example: DockSide },
  { title: "Magnify and reach", Example: DockMagnify },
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
