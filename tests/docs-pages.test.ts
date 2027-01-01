import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { catalog } from "@/app/components/_components/catalog";
import { pages } from "../docs/meta.json";

test("the sidebar and the gallery put each component in the same group", () => {
  let group = "";
  const sidebar: string[] = [];
  for (const page of pages) {
    if (page.startsWith("---")) group = page.replaceAll("-", "");
    else if (group) sidebar.push(`${group}: ${page}`);
  }

  const gallery = catalog.map(
    ({ category, href }) => `${category}: ${href.split("/").pop()}`,
  );
  expect(sidebar.sort()).toEqual(gallery.sort());
});

test("every component page links to related components that exist", () => {
  const files = readdirSync("components")
    .map((name) => `components/${name}/docs.mdx`)
    .filter((file) => existsSync(file));

  for (const file of files) {
    const page = readFileSync(file, "utf8");
    const related = /^related: \[(.+)\]$/m.exec(page)?.[1]?.split(", ");
    const linked = [...page.matchAll(/\/docs\/components\/([\w-]+)/g)].map(
      ([, name]) => name,
    );
    expect(related, file).toHaveLength(2);
    for (const name of [...(related ?? []), ...linked])
      expect(files, file).toContain(`components/${name}/docs.mdx`);
  }
});
