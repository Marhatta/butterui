import { readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

const LANGUAGES: Record<string, string> = {
  ".ts": "ts",
  ".tsx": "tsx",
  ".css": "css",
};

/** True when a component has files of its own besides the component, such as a hook. */
function hasOwnFiles(name: string) {
  const folder = path.join(
    /* turbopackIgnore: true */ process.cwd(),
    "components",
    name,
  );
  return (
    readdirSync(folder).filter(
      (file) => /\.tsx?$/.test(file) && !/\.(test|d)\./.test(file),
    ).length > 1
  );
}

/**
 * Reads a file from this repo the way people will paste it. Examples import
 * a component from `@/components/<name>/<name>`. In their app that is
 * `@/components/butterui/<name>`, or `@/components/butterui/<name>/<name>`
 * when the component has its own files and is saved in a folder.
 */
export async function readSource(file: string) {
  // Pages are built ahead of time, so this only runs at build.
  const code = await readFile(
    path.join(/* turbopackIgnore: true */ process.cwd(), file),
    "utf8",
  );

  return {
    code: code
      // `butterui/` paths are already the ones people have.
      .replace(
        /@\/components\/(?!butterui\/)([\w-]+)\/([\w-]+)"/g,
        (_, name, file) =>
          hasOwnFiles(name)
            ? `@/components/butterui/${name}/${file}"`
            : `@/components/butterui/${file}"`,
      )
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
