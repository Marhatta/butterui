import { CopyButton } from "./copy-button";
import { TextLink } from "./links";
import { Kicker } from "./section-heading";
import { Accent, Dot } from "./type";

const PROMPT =
  "Read https://butterui.dev/llms.txt, then add a ButterUI async button to my settings form.";

const lines = [
  { comment: "Give your AI the whole library", text: "butterui.dev/llms.txt" },
  {
    comment: "Or one page as Markdown",
    text: "butterui.dev/docs/components/async-button.md",
  },
  {
    comment: "Then ask",
    text: "> Add a ButterUI async button to my settings form",
  },
];

/** "Your assistant already knows it": llms.txt and Markdown docs. */
export function AiTools() {
  return (
    <section className="grid items-center gap-16 border-butterui-border border-t py-16 sm:py-28 lg:grid-cols-2 lg:gap-20">
      <div>
        <Kicker>For AI tools</Kicker>
        <h2 className="mt-3.5 font-display-soft text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[0.95] tracking-[-0.035em]">
          Your assistant
          <br />
          <Accent>already knows it</Accent>
          <Dot />
        </h2>
        <p className="mt-7 max-w-md text-base text-butterui-muted leading-relaxed">
          Every docs page is also plain Markdown, and the whole library is in
          one llms.txt file. Point your coding assistant at it and it writes
          ButterUI the way we do.
        </p>
        <div className="mt-7.5 flex items-center gap-7">
          <CopyButton
            text={PROMPT}
            label="Copy prompt"
            className="inline-flex h-11 items-center rounded-full bg-butterui-foreground px-6 font-medium text-[15px] text-butterui-background"
          />
          <TextLink href="/llms.txt">Open llms.txt</TextLink>
        </div>
      </div>

      <div className="dark rounded-[22px] bg-butterui-background px-7 pt-5.5 pb-7.5 font-mono text-butterui-foreground text-sm leading-[1.9]">
        <div aria-hidden="true" className="mb-4.5 flex gap-1.75">
          <span className="size-2.75 rounded-full bg-butterui-raised" />
          <span className="size-2.75 rounded-full bg-butterui-raised" />
          <span className="size-2.75 rounded-full bg-butterui-raised" />
        </div>
        {lines.map((line, index) => (
          <p key={line.comment} className={index > 0 ? "mt-3.5" : ""}>
            <span className="block text-butterui-muted"># {line.comment}</span>
            <span className="break-all">{line.text}</span>
          </p>
        ))}
      </div>
    </section>
  );
}
