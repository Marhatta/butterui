import { ArrowUp, ChevronDown, Copy } from "lucide-react";
import styles from "./landing.module.css";
import { Play } from "./play";

/*
 * The real flow, drawn: copy a docs page as Markdown, then paste it into an AI
 * chat. The two buttons are named as on every docs page.
 */

/** A grey line that stands for text. */
function Line({ width }: { width: string }) {
  return <span className={styles.line} style={{ width }} />;
}

export function AiArt() {
  return (
    <Play className={styles.flow}>
      <div className={styles.sheet}>
        <Line width="34%" />
        <div className="flex gap-2">
          <span className={styles.docButton}>
            <Copy className="size-3.5" />
            Copy Markdown
          </span>
          <span className={styles.docButton}>
            Open
            <ChevronDown className="size-3.5" />
          </span>
        </div>
        <Line width="92%" />
        <Line width="76%" />
      </div>
      <svg
        className={styles.thread}
        viewBox="0 0 120 64"
        fill="none"
        focusable="false"
        aria-hidden="true"
      >
        <path
          className={`${styles.gold} ${styles.draw}`}
          d="M14 2c0 40 92 18 92 58m-7-8 7 8 7-8"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
        />
      </svg>
      <div className={styles.chat}>
        <div className={`${styles.paste} ${styles.appear}`}>
          <code># Async button</code>
          <Line width="88%" />
          <Line width="64%" />
          <code>```tsx</code>
          <Line width="72%" />
        </div>
        <span className={styles.send}>
          <ArrowUp className="size-4" />
        </span>
      </div>
    </Play>
  );
}
