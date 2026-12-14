import Link from "next/link";
import { AppScene } from "./app-scene";
import { HeroTitle } from "./hero-title";
import { PillLink, TextLink } from "./links";
import { COMPONENTS_URL, DOCS_URL, GITHUB_URL } from "./links-data";
import { Reveal } from "./reveal";

const stack = ["React", "TypeScript", "Tailwind CSS", "Motion", "MIT"];

export function Hero() {
  return (
    <section className="pt-16 text-center sm:pt-24">
      <Link
        href={COMPONENTS_URL}
        className="mb-9 inline-flex items-center gap-2 rounded-full bg-butterui-surface px-3.5 py-1.5 text-[13px] shadow-[0_0_0_1px_var(--butterui-border)]"
      >
        <span className="size-1.5 rounded-full bg-butterui-accent-fill" />
        New: Async button
        <span aria-hidden="true" className="text-butterui-muted">
          →
        </span>
      </Link>
      <HeroTitle />
      <Reveal delay={0.45}>
        <p className="mx-auto mt-8 max-w-[500px] text-base text-butterui-muted leading-normal sm:text-lg">
          React components for the moments your app is busy, unsure or wrong.
          Copy the file and it's yours.
        </p>
        <div className="mt-10 flex items-center justify-center gap-7">
          <TextLink href={GITHUB_URL}>GitHub</TextLink>
          <PillLink href={DOCS_URL}>Get started</PillLink>
        </div>
        <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 font-mono text-butterui-muted text-xs uppercase tracking-[0.06em]">
          {stack.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </Reveal>
      <Reveal delay={0.7}>
        <AppScene />
      </Reveal>
    </section>
  );
}
