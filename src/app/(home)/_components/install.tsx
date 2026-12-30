import { cn } from "@/lib/utils";
import { PillLink } from "@/shell/links";
import { START_URL } from "@/shell/links-data";
import site from "@/shell/site.module.css";
import { CommandBox } from "./command-box";
import { Facts } from "./facts";
import styles from "./install.module.css";
import landing from "./landing.module.css";
import { PlayOnce } from "./play-once";
import { ProjectFolder } from "./project-folder";

/** Setting up ButterUI, and what it leaves in a project: only files. */
export function Install() {
  return (
    <section aria-labelledby="install-title" className={landing.section}>
      <div className={cn("light", site.gold, styles.panel)}>
        <div className={styles.words}>
          <h2 id="install-title" className={landing.title}>
            The code is yours
          </h2>
          <p>
            One command puts it in your project, next to your own files. Open
            it, read it, change it.
          </p>
          <CommandBox />
          <PillLink href={START_URL} variant="line">
            Installation guide
          </PillLink>
        </div>
        <PlayOnce className={styles.folder}>
          <ProjectFolder />
        </PlayOnce>
      </div>
      <Facts />
    </section>
  );
}
