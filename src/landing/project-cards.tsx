import { cn } from "@/lib/utils";
import { TextLink } from "./links";
import { COMPONENTS_URL, GITHUB_URL } from "./links-data";
import { Kicker } from "./section-heading";
import { Dot } from "./type";

const cards = [
  {
    kicker: "Open source",
    title: "Built in the open",
    body: "MIT licensed. Read every line, open an issue, or send a fix.",
    link: { href: GITHUB_URL, label: "View on GitHub →" },
  },
  {
    kicker: "Latest",
    title: "Async button",
    body: "Pending, success and error states, retries, and screen reader announcements.",
    link: { href: COMPONENTS_URL, label: "Read the docs →" },
  },
  {
    kicker: "Coming next",
    title: "Undo toast",
    body: "Delete now, undo for a few seconds. The timer waits while you are reading it.",
    link: { href: GITHUB_URL, label: "Follow along →" },
    dark: true,
  },
];

/** Three cards about the project: open source, latest and next. */
export function ProjectCards() {
  return (
    <section aria-label="Project" className="grid gap-4.5 pb-10 md:grid-cols-3">
      {cards.map((card) => (
        <article
          key={card.title}
          className={cn(
            "flex min-h-60 flex-col rounded-3xl bg-butterui-surface p-8.5 text-butterui-foreground shadow-[0_0_0_1px_var(--butterui-border)]",
            card.dark && "dark bg-butterui-background",
          )}
        >
          <Kicker>{card.kicker}</Kicker>
          <h3 className="mt-4 font-display-soft text-[30px] leading-none tracking-[-0.025em]">
            {card.title}
            <Dot />
          </h3>
          <p className="mt-3.5 mb-auto text-[15px] text-butterui-muted leading-normal">
            {card.body}
          </p>
          <TextLink href={card.link.href} className="mt-6.5 w-max">
            {card.link.label}
          </TextLink>
        </article>
      ))}
    </section>
  );
}
