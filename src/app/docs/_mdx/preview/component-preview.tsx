import { asMarkdown } from "fumadocs-core/server";
import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc";
import type { ReactNode } from "react";
import { readSource, readSourceAsMarkdown } from "@/lib/read-source";
import { PreviewBox } from "./preview-box";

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
  // "dock" in "components/dock/examples/preview.tsx".
  const component = path.split("/")[1];

  return (
    <PreviewBox
      code={<ServerCodeBlock code={code} lang={lang} />}
      phoneUrl={phone ? `/preview/${component}` : undefined}
      phoneNote={phoneNote}
      // A tour draws over the whole page, so it can't have colors of its own.
      hasThemeSwitch={component !== "product-tour"}
      className={className}
    >
      {children}
    </PreviewBox>
  );
}
