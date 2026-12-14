import { Kicker } from "./section-heading";
import { Accent, Dot } from "./type";

const questions = [
  {
    question: "Is it free?",
    answer:
      "Yes. Every component is MIT licensed, for personal and commercial work.",
  },
  {
    question: "Why copy and paste, not a package?",
    answer:
      "You own the code. Change anything without forking a library or waiting for a release.",
  },
  {
    question: "Does it work with my form library?",
    answer:
      "Yes. Components take plain props like status and onClick, so they fit any form setup.",
  },
  {
    question: "What about reduced motion?",
    answer:
      "When motion is turned off, parts swap movement for a short fade. Every state still shows.",
  },
  {
    question: "Which versions do I need?",
    answer: "React 18 or 19, Tailwind CSS 4, and Motion for animation.",
  },
  {
    question: "Is it accessible?",
    answer:
      "Each part targets WCAG 2.2 AA and is tested with a keyboard and screen readers.",
  },
];

/** "Good to know": common questions, using native details and summary. */
export function Faq() {
  return (
    <section className="grid gap-12 py-16 sm:py-28 sm:pb-30 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
      <div>
        <Kicker>Questions</Kicker>
        <h2 className="mt-3.5 font-display-soft text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[0.95] tracking-[-0.035em]">
          Good
          <br />
          <Accent>to know</Accent>
          <Dot />
        </h2>
      </div>
      <div className="border-butterui-border border-b">
        {questions.map((item) => (
          <details
            key={item.question}
            className="faq-item group border-butterui-border border-t py-6.5"
          >
            <summary className="flex cursor-pointer list-none justify-between gap-6 font-medium text-[17px] outline-none focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-4 [&::-webkit-details-marker]:hidden">
              {item.question}
              <span
                aria-hidden="true"
                className="font-normal text-butterui-muted transition-transform group-open:rotate-45 motion-reduce:transition-none"
              >
                +
              </span>
            </summary>
            <p className="mt-3 max-w-[560px] text-base text-butterui-muted leading-relaxed">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
