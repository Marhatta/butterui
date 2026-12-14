import { asMarkdown } from "fumadocs-core/server";
import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc";
import { readSource, readSourceAsMarkdown } from "@/lib/read-source";

/**
 * Shows a file from this repo, with a copy button. The page reads the real
 * file when the site is built, so the code on the page is always the code in
 * the repo.
 */
export async function ComponentSource({ path }: { path: string }) {
  // In the Markdown copy for AI tools (src/lib/llms.ts), write the code out.
  if (asMarkdown()) return readSourceAsMarkdown(path);

  const { code, lang, name } = await readSource(path);

  return (
    <ServerCodeBlock code={code} lang={lang} codeblock={{ title: name }} />
  );
}
