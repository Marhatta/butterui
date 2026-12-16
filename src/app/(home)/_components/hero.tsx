import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { PillLink } from "@/shell/links";
import { COMPONENTS_URL, START_URL } from "@/shell/links-data";
import site from "@/shell/site.module.css";
import { ButterCanvas } from "./butter-canvas";
import styles from "./hero.module.css";

/** One word of the headline. Rises into place after `delay` seconds. */
function Word({ delay, children }: { delay: number; children: ReactNode }) {
  return (
    <span className={styles.word} style={{ animationDelay: `${delay}s` }}>
      {children}
    </span>
  );
}

export function Hero() {
  return (
    <section className={cn("light", site.gold, styles.hero)}>
      <ButterCanvas />
      <div className={styles.heroCopy}>
        <h1 className={cn("font-heading", styles.heroTitle)}>
          <Word delay={0}>Small</Word> <Word delay={0.08}>parts,</Word>
          <br />{" "}
          <Word delay={0.16}>
            <em>finely</em>
          </Word>{" "}
          <Word delay={0.24}>made.</Word>
        </h1>
        <p
          className={cn(styles.fadeIn, styles.sub)}
          style={{ animationDelay: "0.8s" }}
        >
          Complete React components for real product interfaces. Copy them into
          your project, and they are yours.
        </p>
        <div
          className={cn(styles.fadeIn, "mt-8")}
          style={{ animationDelay: "1s" }}
        >
          <div className="flex flex-wrap justify-center gap-2.5">
            <PillLink href={START_URL}>Get started</PillLink>
            <PillLink href={COMPONENTS_URL} variant="line">
              Browse components
            </PillLink>
          </div>
        </div>
      </div>
    </section>
  );
}
