"use client";

import {
  CodeBlockTab,
  CodeBlockTabs,
  CodeBlockTabsList,
  CodeBlockTabsTrigger,
} from "fumadocs-ui/components/codeblock";
import { RotateCcwIcon, SunMoonIcon } from "lucide-react";
import { Fragment, type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import { DevicePreview } from "./device-preview";
import { PreviewButton } from "./preview-button";

type Theme = "light" | "dark";

/** The Preview and Code tabs, with buttons to switch the colors and start over. */
export function PreviewBox({
  code,
  phoneUrl,
  phoneNote,
  hasThemeSwitch,
  className,
  children,
}: {
  code: ReactNode;
  /** Adds the Desktop / Phone switch. */
  phoneUrl?: string;
  phoneNote?: string;
  hasThemeSwitch: boolean;
  className?: string;
  children: ReactNode;
}) {
  // Follows the website until people switch it.
  const [theme, setTheme] = useState<Theme>();
  // A new key makes React throw the example away and draw a fresh one.
  const [round, setRound] = useState(0);
  const example = <Fragment key={round}>{children}</Fragment>;

  function switchTheme() {
    const siteIsDark = document.documentElement.classList.contains("dark");
    const current = theme ?? (siteIsDark ? "dark" : "light");
    setTheme(current === "dark" ? "light" : "dark");
  }

  return (
    <CodeBlockTabs defaultValue="preview" className="not-prose relative my-6">
      <CodeBlockTabsList>
        <CodeBlockTabsTrigger value="preview">Preview</CodeBlockTabsTrigger>
        <CodeBlockTabsTrigger value="code">Code</CodeBlockTabsTrigger>
      </CodeBlockTabsList>
      <CodeBlockTab value="preview">
        {/* On the same line as the tabs, but outside their list: these aren't tabs. */}
        <div className="absolute end-2 top-0.5 flex gap-2">
          {hasThemeSwitch && (
            <PreviewButton
              label="Switch the preview between light and dark"
              onClick={switchTheme}
            >
              <SunMoonIcon />
            </PreviewButton>
          )}
          <PreviewButton
            label="Start the preview over"
            onClick={() => setRound(round + 1)}
          >
            <RotateCcwIcon />
          </PreviewButton>
        </div>
        <div
          className={cn(
            "-mx-px -mb-px flex min-h-64 flex-wrap items-center justify-center gap-6 rounded-b-xl border bg-(--preview-stage) p-4 text-butterui-foreground sm:p-8",
            theme,
            className,
          )}
        >
          {phoneUrl ? (
            <DevicePreview
              phoneUrl={theme ? `${phoneUrl}?theme=${theme}` : phoneUrl}
              phoneNote={phoneNote}
              round={round}
            >
              {example}
            </DevicePreview>
          ) : (
            example
          )}
        </div>
      </CodeBlockTab>
      <CodeBlockTab value="code">{code}</CodeBlockTab>
    </CodeBlockTabs>
  );
}
