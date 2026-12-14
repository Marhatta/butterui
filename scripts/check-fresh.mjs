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
run(app, ["add", "motion", "clsx", "tailwind-merge"]);
mkdirSync(join(app, "src/lib"), { recursive: true });
for (const file of readdirSync(shared)) {
  if (/\.tsx?$/.test(file))
    cpSync(join(shared, file), join(app, "src/lib", file));
}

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
