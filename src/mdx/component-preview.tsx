import { asMarkdown } from "fumadocs-core/server";
import {
  CodeBlockTab,
  CodeBlockTabs,
  CodeBlockTabsList,
  CodeBlockTabsTrigger,
} from "fumadocs-ui/components/codeblock";
import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc";
import type { ReactNode } from "react";
import { readSource, readSourceAsMarkdown } from "@/lib/read-source";
import { cn } from "@/lib/utils";

/**
 * A live example with Preview and Code tabs. `path` is the example file, and
 * `children` renders it. The preview uses the ButterUI tokens, so it looks the
 * same here as in your app.
 */
export async function ComponentPreview({
  path,
  children,
  className,
}: {
  path: string;
  children: ReactNode;
  className?: string;
}) {
  // In the Markdown copy for AI tools (src/lib/llms.ts), write the code out.
  if (asMarkdown()) return readSourceAsMarkdown(path);

  const { code, lang } = await readSource(path);

  return (
    <CodeBlockTabs defaultValue="preview" className="not-prose my-6">
      <CodeBlockTabsList>
        <CodeBlockTabsTrigger value="preview">Preview</CodeBlockTabsTrigger>
        <CodeBlockTabsTrigger value="code">Code</CodeBlockTabsTrigger>
      </CodeBlockTabsList>
      <CodeBlockTab value="preview">
        <div
          className={cn(
            "-mx-px -mb-px flex min-h-48 flex-wrap items-center justify-center gap-6 rounded-b-xl border bg-butterui-background p-8 text-butterui-foreground",
            className,
          )}
        >
          {children}
        </div>
      </CodeBlockTab>
      <CodeBlockTab value="code">
        <ServerCodeBlock code={code} lang={lang} />
      </CodeBlockTab>
    </CodeBlockTabs>
  );
}
