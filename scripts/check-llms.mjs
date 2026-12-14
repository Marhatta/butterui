// Checks the Markdown that AI tools read (/docs/<page>.md, /llms-full.txt).
// Every ComponentPreview and ComponentSource must have been replaced by its
// code. If one is left, an AI tool would get a tag instead of the code.
//
// Run `pnpm build` first. This reads the files that the build wrote.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.join(process.cwd(), ".next/server/app/llms");
const files = (await readdir(root, { recursive: true })).filter((file) =>
  file.endsWith(".body"),
);

if (files.length === 0) {
  console.error("No Markdown files found. Run `pnpm build` first.");
  process.exit(1);
}

let failed = false;
for (const file of files) {
  const text = await readFile(path.join(root, file), "utf8");
  if (/<Component(Preview|Source)\b|\0/.test(text)) {
    console.error(`${file} still has a ComponentPreview or ComponentSource.`);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log(`Checked ${files.length} Markdown files. All code is filled in.`);
