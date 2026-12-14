import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { MockButton, MockOtp, MockToast } from "./mocks";
import { SectionHeading } from "./section-heading";
import { Accent, Dot } from "./type";

type Spread = {
  lead: string;
  stress: string;
  caption: string;
  picture: ReactNode;
  pictureLabel: string;
};

const spreads: Spread[] = [
  {
    lead: "While it",
    stress: "saves.",
    caption:
      "The button keeps its size, tells screen readers what is happening, and won't send the form twice.",
    picture: <MockButton pending>Saving</MockButton>,
    pictureLabel: "A button showing a spinner and the word Saving.",
  },
  {
    lead: "When they",
    stress: "change their mind.",
    caption:
      "Delete now, undo for a few seconds. The timer pauses while the pointer or keyboard focus is on it.",
    picture: <MockToast>Invoice deleted</MockToast>,
    pictureLabel: "A toast that says Invoice deleted, with an Undo action.",
  },
  {
    lead: "When it goes",
    stress: "wrong, gently.",
    caption:
      "A wrong code shakes once, clears, and says why. No red walls of text.",
    picture: <MockOtp digits={["4", "8", "1", "9", "0", "2"]} error />,
    pictureLabel: "A six digit code input marked as wrong.",
  },
];

/** "Made for the in-between": three magazine-style spreads, one moment each. */
export function Spreads() {
  return (
    <section className="border-butterui-border border-t pt-16 sm:pt-24">
      <SectionHeading
        kicker="The details"
        title={
          <>
            Made for the
            <br />
            <Accent>in-between</Accent>
            <Dot />
          </>
        }
        lede="Most components look finished when nothing is happening. Ours are designed for the seconds after someone clicks."
        className="pb-5"
      />
      {spreads.map((spread, index) => (
        <div
          key={spread.stress}
          className="grid border-butterui-border border-t lg:min-h-[460px] lg:grid-cols-2"
        >
          <div
            className={cn(
              "flex flex-col justify-between gap-8 py-12 lg:py-16",
              index % 2 === 1 ? "lg:order-2 lg:pl-16" : "lg:pr-16",
            )}
          >
            <h3 className="font-display-soft text-[clamp(2.25rem,4vw,3.5rem)] leading-[0.95] tracking-[-0.035em]">
              {spread.lead}
              <br />
              <Accent>{spread.stress}</Accent>
            </h3>
            <p className="max-w-sm text-base text-butterui-muted leading-relaxed">
              {spread.caption}
            </p>
          </div>
          <div
            role="img"
            aria-label={spread.pictureLabel}
            className="mb-10 grid min-h-56 place-items-center sm:min-h-80 overflow-hidden rounded-[28px] bg-butterui-raised lg:my-10"
          >
            <div className="sm:scale-[1.35]">{spread.picture}</div>
          </div>
        </div>
      ))}
    </section>
  );
}
