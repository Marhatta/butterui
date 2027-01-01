"use client";

import { useState } from "react";
import { CopyButton } from "@/shell/copy-button";
import styles from "./install.module.css";

const ADD = "shadcn@latest add https://butterui.dev/r/setup.json";

const WAYS = [
  { name: "npm", text: `npx ${ADD}` },
  { name: "pnpm", text: `pnpm dlx ${ADD}` },
  { name: "yarn", text: `yarn dlx ${ADD}` },
  { name: "bun", text: `bunx --bun ${ADD}` },
  {
    name: "AI prompt",
    text: "Set up ButterUI in my project. Follow https://butterui.dev/docs/installation.md",
  },
] as const;

/** The setup command for each package manager, and a prompt for an AI tool. */
export function CommandBox() {
  const [way, setWay] = useState<(typeof WAYS)[number]>(WAYS[0]);

  return (
    <div className={styles.command}>
      <fieldset aria-label="How to set it up" className={styles.ways}>
        {WAYS.map((each) => (
          <button
            key={each.name}
            type="button"
            aria-pressed={each === way}
            onClick={() => setWay(each)}
          >
            {each.name}
          </button>
        ))}
      </fieldset>
      <div className={styles.line}>
        <code>{way.text}</code>
        <CopyButton
          text={way.text}
          name={way.name === "AI prompt" ? "prompt" : "install command"}
        />
      </div>
    </div>
  );
}
