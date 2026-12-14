import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Kbd, MockButton } from "./mocks";
import { SectionHeading } from "./section-heading";
import { Accent, Dot } from "./type";

type Detail = {
  title: string;
  body: string;
  picture: ReactNode;
  wide?: boolean;
};

const details: Detail[] = [
  {
    title: "Motion you can interrupt",
    body: "Click again mid-animation and it changes course from where it is. No waiting for it to finish.",
    picture: <SpringCurve />,
    wide: true,
  },
  {
    title: "Respects reduced motion",
    body: "If someone turns motion off, parts fade instead of move. Nothing is lost.",
    picture: (
      <>
        <span className="relative h-6 w-10 rounded-full bg-butterui-primary">
          <span className="absolute top-[3px] right-[3px] size-4.5 rounded-full bg-butterui-surface" />
        </span>
        <span className="text-[13px] text-butterui-muted">Reduce motion</span>
      </>
    ),
  },
  {
    title: "Light and dark",
    body: "Every token has a dark value. Add one class and it all follows.",
    picture: (
      <>
        <MockButton>Save</MockButton>
        <span className="dark rounded-(--butterui-radius) bg-butterui-background p-1.5">
          <MockButton>Save</MockButton>
        </span>
      </>
    ),
  },
  {
    title: "Works with your forms",
    body: "Plain props, so it fits React Hook Form, Formik, server actions or your own state.",
    picture: (
      <code className="dark block w-full rounded-xl bg-butterui-background px-4.5 py-4 font-mono text-[13px] text-butterui-muted">
        <span className="text-butterui-accent">{"<AsyncButton"}</span>{" "}
        <span className="text-butterui-foreground">status</span>
        {"={isSubmitting ? "}
        <span className="text-butterui-foreground">"pending"</span>
        {" : "}
        <span className="text-butterui-foreground">"idle"</span>
        {"} "}
        <span className="text-butterui-accent">{"/>"}</span>
      </code>
    ),
    wide: true,
  },
  {
    title: "React 18 and 19",
    body: 'Strict TypeScript, exported prop types, and "use client" only where it is needed.',
    picture: ["React 18", "React 19", "TS strict"].map((tag) => (
      <span
        key={tag}
        className="rounded-lg bg-butterui-raised px-2.5 py-1.5 font-mono text-xs"
      >
        {tag}
      </span>
    )),
  },
  {
    title: "Every key handled",
    body: "Tab, Enter, Space and Escape do what people expect, with a focus ring you can see.",
    picture: ["Tab", "Enter", "Space", "Esc"].map((key) => (
      <Kbd key={key}>{key}</Kbd>
    )),
    wide: true,
  },
];

/** "The parts you don't see": a grid of the quiet work each component does. */
export function DetailsGrid() {
  return (
    <section className="border-butterui-border border-t py-16 sm:py-24">
      <SectionHeading
        kicker="Built properly"
        title={
          <>
            The parts you
            <br />
            <Accent>don't see</Accent>
            <Dot />
          </>
        }
        lede="What makes a component feel finished is mostly invisible. This is what each ButterUI part does before you write a line."
      />
      <ul className="mt-12 grid gap-4.5 md:grid-cols-3">
        {details.map((detail) => (
          <li
            key={detail.title}
            className={cn(
              "flex min-h-56 flex-col rounded-[22px] bg-butterui-surface p-7.5 shadow-[0_0_0_1px_var(--butterui-border)]",
              detail.wide && "md:col-span-2",
            )}
          >
            <h3 className="font-semibold text-lg">{detail.title}</h3>
            <p className="mt-2 text-[14.5px] text-butterui-muted leading-normal">
              {detail.body}
            </p>
            <div
              aria-hidden="true"
              className="mt-auto flex items-center gap-2.5 pt-6.5"
            >
              {detail.picture}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A spring that overshoots a little and settles, drawn as a line. */
function SpringCurve() {
  return (
    <svg
      viewBox="0 0 600 100"
      className="h-25 w-full"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 90 C 120 90, 150 8, 250 12 S 340 30, 380 22 S 460 18, 600 20"
        className="stroke-butterui-accent-fill"
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M0 20 H600"
        className="stroke-butterui-border"
        strokeDasharray="4 6"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
