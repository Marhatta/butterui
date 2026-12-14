import { readFile } from "node:fs/promises";
import path from "node:path";

const LANGUAGES: Record<string, string> = {
  ".ts": "ts",
  ".tsx": "tsx",
  ".css": "css",
};

/**
 * Reads a file from this repo the way people will paste it. Examples import
 * components from `@/components/<name>/`, which becomes
 * `@/components/butterui/` in their app.
 */
export async function readSource(file: string) {
  // Pages are built ahead of time, so this only runs at build.
  const code = await readFile(
    path.join(/* turbopackIgnore: true */ process.cwd(), file),
    "utf8",
  );

  return {
    code: code
      .replace(/@\/components\/[\w-]+\//g, "@/components/butterui/")
      .trimEnd(),
    lang: LANGUAGES[path.extname(file)] ?? "text",
    name: path.basename(file),
  };
}

/** A file from this repo as a Markdown code block, for the AI copy of a page. */
export async function readSourceAsMarkdown(file: string) {
  const { code, lang, name } = await readSource(file);
  return `\`\`\`${lang} title="${name}"\n${code}\n\`\`\`\n`;
}
