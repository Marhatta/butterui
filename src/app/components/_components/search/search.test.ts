import { expect, test } from "vitest";
import { catalog } from "../catalog";
import { highlight, search } from "./search";

const names = (query: string) => search(catalog, query).map((e) => e.name);

test("an empty search keeps everything in catalog order", () => {
  expect(names("  ")).toEqual(catalog.map((entry) => entry.name));
});

test("a name that starts with the word comes first", () => {
  expect(names("dock")[0]).toBe("Dock");
  expect(names("task")).toEqual(["Task tray"]);
});

test("every word has to fit", () => {
  expect(names("save field")).toEqual(["Autosave field"]);
  expect(names("auto dock")).toEqual([]);
});

test("keywords and the category find a component too", () => {
  expect(names("upload")).toEqual(["Task tray"]);
  expect(names("spinner")).toEqual(["Async button"]);
  expect(names("navigation")).toEqual(["Dock", "Product tour"]);
});

test("a short form still finds the name", () => {
  expect(names("asnc")).toEqual(["Async button"]);
});

test("a loose match stays inside one word", () => {
  expect(names("auto")).not.toContain("Async button");
});

test("a docs slug works, and keywords ignore capital letters", () => {
  expect(names("auto-save")).toEqual(["Autosave field"]);
  const mixed = {
    ...catalog[3],
    keywords: ["macOS"],
  } as (typeof catalog)[number];
  expect(search([mixed], "macos")).toHaveLength(1);
});

test("highlight marks the searched letters, ignoring case", () => {
  expect(highlight("Autosave field", ["auto", "FIE".toLowerCase()])).toEqual([
    { text: "Auto", match: true },
    { text: "save ", match: false },
    { text: "fie", match: true },
    { text: "ld", match: false },
  ]);
});
