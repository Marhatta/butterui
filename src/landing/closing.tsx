import { PillLink } from "./links";
import { DOCS_URL } from "./links-data";
import { Accent, Dot } from "./type";

export function Closing() {
  return (
    <section className="border-butterui-border border-t pt-20 pb-24 sm:pt-28 sm:pb-32 text-center">
      <h2 className="font-display-soft text-[clamp(2.75rem,6.5vw,5.5rem)] leading-[0.92] tracking-[-0.045em]">
        Make the small
        <br />
        <Accent>things</Accent> right
        <Dot />
      </h2>
      <PillLink href={DOCS_URL} className="mt-12">
        Get started
      </PillLink>
    </section>
  );
}
