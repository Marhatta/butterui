import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import registry from "../../registry.json";

// The registry.json files tell the install command which files a component has.
// These tests fail when a component changes and its list doesn't.

type Item = {
  name: string;
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: { path: string; target: string }[];
};

const read = (path: string) => readFileSync(path, "utf8");
const readItems = (folder: string): Item[] =>
  JSON.parse(read(`components/${folder}/registry.json`)).items;
const withoutEnding = (path: string) => path.replace(/\.\w+$/, "");

const shared = readItems("shared");
const names = readdirSync("components", { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== "shared")
  .map((entry) => entry.name);

test("the main list has every component", () => {
  expect([...registry.include].sort()).toEqual(
    ["shared", ...names]
      .map((name) => `components/${name}/registry.json`)
      .sort(),
  );
});

for (const name of names) {
  const items = readItems(name);
  const [item] = items;
  if (!item) throw new Error(`components/${name}/registry.json is empty`);
  const docs = read(`components/${name}/docs.mdx`);
  const needed = shared.filter((one) =>
    item.registryDependencies?.includes(`marhatta/butterui/${one.name}`),
  );

  test(`${name} comes with everything it imports`, () => {
    const added = [item, ...needed].flatMap(({ files }) =>
      files.map((file) => withoutEnding(file.target)),
    );
    const packages = ["react", "react-dom", ...(item.dependencies ?? [])];

    for (const { path, target } of item.files) {
      const code = read(`components/${name}/${path}`);
      for (const [, from = ""] of code.matchAll(/\bfrom "([^"]+)"/g)) {
        const found = from.startsWith("./")
          ? added.includes(target.replace(/[^/]+$/, from.slice(2)))
          : from.startsWith("@/")
            ? added.includes(from.slice(2))
            : packages.includes(from.split("/")[0] ?? "");
        expect(found, `${path} imports ${from}`).toBe(true);
      }
    }
  });

  test(`the ${name} page matches its list`, () => {
    expect(items.map((one) => one.name)).toEqual([name]);
    expect(docs).toContain(
      `title: ${item.title}\ndescription: ${item.description}\n`,
    );
    expect(docs).toContain(`npx shadcn@latest add marhatta/butterui/${name}\n`);
    // The setup files are on the Installation page.
    const sources = [
      ...item.files.map(({ path }) => `components/${name}/${path}`),
      ...needed
        .filter((one) => one.name !== "setup")
        .flatMap(({ files }) =>
          files.map(({ path }) => `components/shared/${path}`),
        ),
    ];
    for (const path of sources)
      expect(docs).toContain(`<ComponentSource path="${path}" />`);
  });
}
