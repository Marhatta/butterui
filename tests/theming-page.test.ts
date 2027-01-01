import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

/** Every token with its value, from a part of a CSS file. */
const read = (css: string) =>
  [...css.matchAll(/^ {2}(--butterui-[\w-]+): ([^;]+);/gm)].map(
    ([, name, value]) => `${name}: ${value}`,
  );

test("the theming page lists every token, with our real values", () => {
  const file = readFileSync("components/shared/tokens.css", "utf8");
  const [light = "", dark = ""] = file.split("\n.dark {");
  const page = readFileSync("docs/theming.mdx", "utf8");
  const all = page.split("## All the variables")[1]?.split("```")[1] ?? "";
  const [pageLight = "", pageDark = ""] = all.split("\n.dark {");

  expect(read(pageLight)).toEqual(read(light));
  expect(read(pageDark)).toEqual(read(dark));
});
