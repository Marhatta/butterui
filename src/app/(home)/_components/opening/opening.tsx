import { cn } from "@/lib/utils";
import site from "@/shell/site.module.css";
import { AppStage } from "../app-window/app-stage";
import { ButterCanvas } from "../butter/butter-canvas";
import { Hero } from "./hero";
import styles from "./opening.module.css";

/**
 * The top of the home page. The butter stays behind while people scroll: first
 * the headline, then an app that comes apart into its ButterUI parts.
 */
export function Opening() {
  return (
    <div className={cn("light", site.gold, styles.opening)}>
      <div className={styles.butter}>
        <ButterCanvas pinned />
      </div>
      <div className={styles.content}>
        <Hero />
        <AppStage />
      </div>
    </div>
  );
}
