import { Kbd, MockButton } from "./mocks";
import { Kicker } from "./section-heading";
import { Accent, Dot } from "./type";

/** What a screen reader says while someone saves, deletes and undoes. */
const transcript = [
  { time: "0.0s", line: "Save changes, button" },
  { time: "0.1s", line: "Saving", announced: true },
  { time: "1.4s", line: "Saved", announced: true },
  { time: "4.0s", line: "Invoice deleted. Undo, button" },
  { time: "6.2s", line: "Invoice restored", announced: true },
];

/** "Heard, not just seen": accessibility, with a screen reader transcript. */
export function Accessibility() {
  return (
    <section className="grid items-center gap-16 border-butterui-border border-t py-16 sm:py-28 lg:grid-cols-2 lg:gap-20">
      <div>
        <Kicker>For everyone</Kicker>
        <h2 className="mt-3.5 font-display-soft text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[0.95] tracking-[-0.035em]">
          Heard,
          <br />
          <Accent>not just seen</Accent>
          <Dot />
        </h2>
        <p className="mt-7 max-w-md text-base text-butterui-muted leading-relaxed">
          Every part uses real buttons and inputs, works with a keyboard alone,
          and tells screen readers what changed. We test each one with VoiceOver
          and NVDA, and to WCAG 2.2 AA.
        </p>
        <div aria-hidden="true" className="mt-9 flex items-center gap-4">
          <MockButton className="outline-2 outline-butterui-ring outline-offset-3">
            Save changes
          </MockButton>
          <Kbd>Tab</Kbd>
          <Kbd>Enter</Kbd>
        </div>
      </div>

      <figure className="dark rounded-3xl bg-butterui-background px-9 py-8.5 font-mono text-butterui-foreground text-sm leading-[1.9]">
        <figcaption className="mb-4.5 flex justify-between text-butterui-muted text-xs uppercase tracking-[0.06em]">
          <span>Screen reader</span>
          <span>VoiceOver</span>
        </figcaption>
        <ol>
          {transcript.map((entry) => (
            <li key={entry.time} className="flex gap-4.5">
              <span className="w-16 flex-none text-butterui-muted">
                {entry.time}
              </span>
              <span className={entry.announced ? "text-butterui-accent" : ""}>
                {entry.line}
              </span>
            </li>
          ))}
        </ol>
      </figure>
    </section>
  );
}
