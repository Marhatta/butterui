import type { ReactNode } from "react";
import { MockButton, MockOtp, MockProgress } from "./mocks";
import { Accent, Dot } from "./type";

/**
 * One big sentence with small pictures of components standing in for words.
 * Each picture has a text twin for screen readers.
 */
export function Sentence() {
  return (
    <section className="py-24 sm:py-32">
      <p className="max-w-[1040px] font-display-soft text-[clamp(1.75rem,3.5vw,3rem)] leading-[1.32] tracking-[-0.025em]">
        Apps spend their days{" "}
        <Chip label="saving">
          <MockButton pending>Saving</MockButton>
        </Chip>
        , uploading{" "}
        <Chip label="a file">
          <span className="inline-block w-[150px] rounded-xl bg-butterui-surface px-3 py-2.5 shadow-card">
            <MockProgress value={62} />
          </span>
        </Chip>
        , waiting on a code{" "}
        <Chip label="four, eight, one">
          <MockOtp digits={["4", "8", "1", ""]} />
        </Chip>{" "}
        and, now and then, asking you to{" "}
        <Chip label="try again">
          <MockButton error>Try again</MockButton>
        </Chip>
        . We make those moments feel <Accent>finished</Accent>
        <Dot />
      </p>
    </section>
  );
}

/** Sits in the line of text like a word. `zoom` grows it and its space. */
function Chip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="mx-1 inline-flex -translate-y-1 align-middle sm:[zoom:1.2]"
      >
        {children}
      </span>
      <span className="sr-only">{label}</span>
    </>
  );
}
