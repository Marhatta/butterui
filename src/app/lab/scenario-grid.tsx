import type { ComponentType } from "react";

export type Scenario = { title: string; what: string; Example: ComponentType };

/**
 * The real-world examples of one component, as cards. They are the same
 * files its docs page shows under "Real-world examples".
 */
export function ScenarioGrid({ scenarios }: { scenarios: Scenario[] }) {
  return (
    <div className="flex flex-col gap-6 bg-butterui-background p-6 text-butterui-foreground">
      <h1 className="font-medium text-xl">Real-world examples</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        {scenarios.map(({ title, what, Example }) => (
          <section
            key={title}
            className="flex min-w-0 flex-col gap-3 rounded-2xl border border-butterui-border p-5"
          >
            <div>
              <h2 className="font-medium">{title}</h2>
              <p className="mt-1 text-butterui-muted text-sm">{what}</p>
            </div>
            <Example />
          </section>
        ))}
      </div>
    </div>
  );
}
