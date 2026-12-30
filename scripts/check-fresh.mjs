// Adds every component to a brand new Next.js app, the way the install command
// does, and builds it. Run with `pnpm check:fresh`. Needs the internet.
import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

// The main registry.json points at one for each component. The paths in those
// start from their own folder.
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const items = readJson("registry.json").include.flatMap((list) =>
  readJson(list).items.map((item) => ({
    ...item,
    files: item.files.map((file) => ({
      ...file,
      path: join(dirname(list), file.path),
    })),
  })),
);

const workspace = mkdtempSync(join(tmpdir(), "butterui-fresh-"));
const app = join(workspace, "app");

function run(cwd, args) {
  try {
    execFileSync("pnpm", args, { cwd, stdio: "pipe" });
  } catch (error) {
    console.error(`${error.stdout}${error.stderr}`);
    console.error(`FAIL: pnpm ${args.join(" ")}\nThe app is in ${app}`);
    process.exit(1);
  }
}

console.log("Checking registry.json...");
run(process.cwd(), ["dlx", "shadcn@latest", "registry", "validate"]);

console.log("Creating a new Next.js app...");
run(workspace, [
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

// The install command reads these lists from GitHub. This does the same with
// the files you have now, so it can fail before a change is merged.
console.log("Adding the components...");
run(app, ["add", ...new Set(items.flatMap((item) => item.dependencies ?? []))]);
for (const { path, target } of items.flatMap((item) => item.files))
  cpSync(path, join(app, "src", target));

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
run(app, ["build"]);
rmSync(workspace, { recursive: true, force: true });
console.log(`PASS: ${demos.join(", ")} builds in a new Next.js app.`);
