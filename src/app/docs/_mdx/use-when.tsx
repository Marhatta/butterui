import { asMarkdown } from "fumadocs-core/server";

type UseWhenProps = {
  use: string;
  /** Reasons not to use it, each a short sentence. */
  avoid: string[];
};

/** When to use a component, and when not to. */
export function UseWhen({ use, avoid }: UseWhenProps) {
  // In the Markdown copy for AI tools, write it out as text.
  if (asMarkdown()) {
    const reasons = avoid.map((reason) => `- ${reason}`).join("\n");
    return `Use it when: ${use}\n\nAvoid it when:\n\n${reasons}`;
  }

  return (
    <dl className="not-prose my-8 grid gap-x-8 gap-y-4 text-sm leading-relaxed sm:grid-cols-2">
      <div>
        <dt className="font-medium">Use it when</dt>
        <dd className="mt-1 text-fd-muted-foreground">{use}</dd>
      </div>
      <div>
        <dt className="font-medium">Avoid it when</dt>
        {avoid.map((reason) => (
          <dd key={reason} className="mt-1 text-fd-muted-foreground">
            {reason}
          </dd>
        ))}
      </div>
    </dl>
  );
}
