import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc";
import { readSource } from "@/lib/read-source";

/**
 * Shows a file from this repo, with a copy button. The page reads the real
 * file when the site is built, so the code on the page is always the code in
 * the repo.
 */
export async function ComponentSource({ path }: { path: string }) {
  const { code, lang, name } = await readSource(path);

  return (
    <ServerCodeBlock code={code} lang={lang} codeblock={{ title: name }} />
  );
}
