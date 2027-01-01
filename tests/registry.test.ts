import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import registry from "../registry.json";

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
  const item = items.find((one) => one.name === name);
  if (!item)
    throw new Error(`components/${name}/registry.json has no "${name}"`);
  const docs = read(`components/${name}/docs.mdx`);
  // A component can have a few items, such as one for each part. Each item
  // lists what it needs, and that list can point at other items of the component.
  const everyItem = [...shared, ...items];
  const needs = (one: Item, seen = new Set<Item>()): Set<Item> => {
    for (const dependency of one.registryDependencies ?? []) {
      const found = everyItem.find(
        (other) => `https://butterui.dev/r/${other.name}.json` === dependency,
      );
      if (!found) throw new Error(`${one.name} needs ${dependency}`);
      if (!seen.has(found)) {
        seen.add(found);
        needs(found, seen);
      }
    }
    return seen;
  };

  for (const one of items) {
    test(`${one.name} comes with everything it imports`, () => {
      const needed = needs(one);
      const added = [one, ...needed].flatMap(({ files }) =>
        files.map((file) => withoutEnding(file.target)),
      );
      const packages = [
        "react",
        "react-dom",
        ...[one, ...needed].flatMap((other) => other.dependencies ?? []),
      ];

      for (const { path, target } of one.files) {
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
  }

  test(`the ${name} page matches its list`, () => {
    expect(docs).toContain(
      `title: ${item.title}\ndescription: ${item.description}\n`,
    );
    // An item that only comes along with others doesn't need its own command.
    const comesAlong = items.flatMap((one) => [...needs(one)]);
    for (const one of items.filter((one) => !comesAlong.includes(one)))
      expect(docs).toContain(
        `npx shadcn@latest add https://butterui.dev/r/${one.name}.json\n`,
      );
    // The setup files are on the Installation page.
    const sources = [
      ...items.flatMap(({ files }) =>
        files.map(({ path }) => `components/${name}/${path}`),
      ),
      ...[...needs(item)]
        .filter((one) => shared.includes(one) && one.name !== "setup")
        .flatMap(({ files }) =>
          files.map(({ path }) => `components/shared/${path}`),
        ),
    ];
    for (const path of sources)
      expect(docs).toContain(`<ComponentSource path="${path}" />`);
  });
}
