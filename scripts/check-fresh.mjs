// Copies the components into a brand new Next.js app, the way a user would, and
// builds it. Run with `pnpm check:fresh`. Needs the internet.
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const components = resolve("components");
const shared = join(components, "shared");

// Every file a component imports from its own folder or from shared hooks must
// be listed on its docs page. Otherwise people copy the component and it breaks.
function checkDocsListFiles() {
  const missing = [];
  for (const name of readdirSync(components)) {
    if (name === "shared") continue;
    const folder = join(components, name);
    const docs = readFileSync(join(folder, "docs.mdx"), "utf8");
    for (const file of readdirSync(folder)) {
      if (!/\.tsx?$/.test(file) || /\.(test|d)\./.test(file)) continue;
      const code = readFileSync(join(folder, file), "utf8");
      for (const [, path] of code.matchAll(
        /from "((?:\.\/|@\/hooks\/)[^"]+)"/g,
      )) {
        const source = path.startsWith("./")
          ? `components/${name}/${path.slice(2)}`
          : `components/shared/hooks/${path.slice("@/hooks/".length)}`;
        // A shared hook may instead be linked to its own page in docs/hooks,
        // and that page must list the file.
        const hook =
          path.startsWith("@/hooks/") && path.slice("@/hooks/".length);
        const hookPage = hook && join("docs", "hooks", `${hook}.mdx`);
        const linked =
          hookPage &&
          existsSync(hookPage) &&
          docs.includes(`(/docs/hooks/${hook})`) &&
          readFileSync(hookPage, "utf8").includes(`path="${source}.ts"`);
        if (
          !linked &&
          !docs.includes(`path="${source}.ts"`) &&
          !docs.includes(`path="${source}.tsx"`)
        )
          missing.push(
            `${name}/${file} imports ${path}, but docs.mdx does not list ${source}`,
          );
      }
    }
  }
  if (missing.length) {
    console.error(
      `FAIL: files missing from docs pages:\n${missing.join("\n")}`,
    );
    process.exit(1);
  }
}
checkDocsListFiles();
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

// The same steps as the Installation page in docs/.
console.log("Copying the components...");
run(app, ["add", "motion", "lucide-react", "clsx", "tailwind-merge"]);
mkdirSync(join(app, "src/lib"), { recursive: true });
for (const file of readdirSync(shared)) {
  if (/\.tsx?$/.test(file))
    cpSync(join(shared, file), join(app, "src/lib", file));
}
// Users copy the hooks, not their tests.
cpSync(join(shared, "hooks"), join(app, "src/hooks"), {
  recursive: true,
  filter: (path) => !/\.test\./.test(path),
});

const globals = join(app, "src/app/globals.css");
const tokens = readFileSync(join(shared, "tokens.css"), "utf8");
writeFileSync(
  globals,
  readFileSync(globals, "utf8").replace(
    '@import "tailwindcss";',
    `@import "tailwindcss";\n${tokens}`,
  ),
);

const target = join(app, "src/components/butterui");
mkdirSync(target, { recursive: true });
const demos = [];
for (const name of readdirSync(components)) {
  if (name === "shared") continue;
  const folder = join(components, name);
  for (const file of readdirSync(folder)) {
    if (!/\.tsx?$/.test(file) || /\.(test|d)\./.test(file)) continue;
    cpSync(join(folder, file), join(target, file));
  }
  // The demo goes on the page, so every component is really used. In this
  // repo it imports from @/components/<name>/, so point that at the copied files.
  const demo = join(folder, "examples", "demo.tsx");
  if (existsSync(demo)) {
    const code = readFileSync(demo, "utf8").replaceAll(
      `@/components/${name}/`,
      "./",
    );
    writeFileSync(join(target, `${name}-demo.tsx`), code);
    demos.push(name);
  }
}

writeFileSync(
  join(app, "src/app/page.tsx"),
  `${demos.map((name, i) => `import Demo${i} from "@/components/butterui/${name}-demo";`).join("\n")}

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
