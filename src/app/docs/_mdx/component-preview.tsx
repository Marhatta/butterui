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
import { DevicePreview } from "./device-preview";
import { PreviewStage } from "./preview-stage";

/**
 * A live example with Preview and Code tabs. `path` is the example file, and
 * `children` renders it. The preview uses the ButterUI tokens, so it looks the
 * same here as in your app. `phone` adds a Desktop / Phone switch, for a
 * component that looks different on a phone.
 */
export async function ComponentPreview({
  path,
  children,
  className,
  phone = false,
  phoneNote,
}: {
  path: string;
  children: ReactNode;
  className?: string;
  /** Needs a page for the phone at src/app/preview/<component>. */
  phone?: boolean;
  /** A line under the phone, for what only works with a finger. */
  phoneNote?: string;
}) {
  // In the Markdown copy for AI tools (src/lib/llms.ts), write the code out.
  if (asMarkdown()) return readSourceAsMarkdown(path);

  const { code, lang } = await readSource(path);
  // "components/dock/examples/preview.tsx" becomes "/preview/dock".
  const phoneUrl = `/preview/${path.split("/")[1]}`;

  return (
    <CodeBlockTabs defaultValue="preview" className="not-prose my-6">
      <CodeBlockTabsList>
        <CodeBlockTabsTrigger value="preview">Preview</CodeBlockTabsTrigger>
        <CodeBlockTabsTrigger value="code">Code</CodeBlockTabsTrigger>
      </CodeBlockTabsList>
      <CodeBlockTab value="preview">
        <PreviewStage className={className}>
          {phone ? (
            <DevicePreview phoneUrl={phoneUrl} phoneNote={phoneNote}>
              {children}
            </DevicePreview>
          ) : (
            children
          )}
        </PreviewStage>
      </CodeBlockTab>
      <CodeBlockTab value="code">
        <ServerCodeBlock code={code} lang={lang} />
      </CodeBlockTab>
    </CodeBlockTabs>
  );
}
