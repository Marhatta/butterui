// Adds every component to a brand new Next.js app, the way the install command
// does, and builds it. Run with `pnpm check:fresh`. Needs the internet.
import { execFile } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { promisify } from "node:util";

const workspace = mkdtempSync(join(tmpdir(), "butterui-fresh-"));
const app = join(workspace, "app");
const built = join(workspace, "r");

// The install command reads these files from butterui.dev. This serves the ones
// you have now from your computer, so a mistake shows before it is online.
const server = createServer((request, response) => {
  const file = join(built, basename(request.url));
  const isThere = existsSync(file);
  response.writeHead(isThere ? 200 : 404, {
    "Content-Type": "application/json",
  });
  response.end(isThere ? toThisComputer(readFileSync(file, "utf8")) : "{}");
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const site = `http://127.0.0.1:${server.address().port}`;
const toThisComputer = (json) =>
  json.replaceAll("https://butterui.dev/r/", `${site}/`);

// Doesn't block, so the server above can answer while a command runs.
async function run(cwd, args) {
  try {
    await promisify(execFile)("pnpm", args, { cwd });
  } catch (error) {
    console.error(`${error.stdout}${error.stderr}`);
    console.error(`FAIL: pnpm ${args.join(" ")}\nThe app is in ${app}`);
    process.exit(1);
  }
}

console.log("Checking registry.json...");
await run(process.cwd(), ["exec", "shadcn", "registry", "validate"]);
await run(process.cwd(), ["exec", "shadcn", "build", "--output", built]);
const { items } = JSON.parse(
  readFileSync(join(built, "registry.json"), "utf8"),
);

console.log("Creating a new Next.js app...");
await run(workspace, [
  "dlx",
  "create-next-app@latest",
  "app",
  "--ts",
  "--tailwind",
  "--app",
  "--src-dir",
  "--import-alias",
  "@/*",
  "--use-pnpm",
  "--no-linter",
  "--no-react-compiler",
  "--no-agents-md",
  "--disable-git",
  "--yes",
]);

console.log("Adding the components...");
await run(app, [
  "dlx",
  "shadcn@latest",
  "add",
  "--yes",
  ...items.map(({ name }) => `${site}/${name}.json`),
]);

const globals = join(app, "src/app/globals.css");
writeFileSync(
  globals,
  readFileSync(globals, "utf8").replace(
    '@import "tailwindcss";',
    '@import "tailwindcss";\n@import "../components/butterui/tokens.css";',
  ),
);

// Every component's demo goes on the page, so each one is really used. In this
// repo it imports from @/components/<name>/, so point that at the added files.
const mainFiles = items
  .flatMap((item) => item.files)
  .filter(({ path }) => /^components\/([^/]+)\/\1\.tsx$/.test(path));
const demos = mainFiles.map(({ path }) => path.split("/")[1]);
for (const [index, name] of demos.entries()) {
  const folder = mainFiles[index].target.replace(`/${name}.tsx`, "/");
  const code = readFileSync(`components/${name}/examples/demo.tsx`, "utf8");
  writeFileSync(
    join(app, `src/app/${name}-demo.tsx`),
    code.replaceAll(`@/components/${name}/`, `@/${folder}`),
  );
}

writeFileSync(
  join(app, "src/app/page.tsx"),
  `${demos.map((name, i) => `import Demo${i} from "./${name}-demo";`).join("\n")}

export default function Page() {
  return (
    <>
      ${demos.map((_, i) => `<Demo${i} />`).join("\n      ")}
    </>
  );
}
`,
);

console.log("Building...");
await run(app, ["build"]);
rmSync(workspace, { recursive: true, force: true });
server.close();
console.log(`PASS: ${demos.join(", ")} builds in a new Next.js app.`);
