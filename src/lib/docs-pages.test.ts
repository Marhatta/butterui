import { expect, test } from "vitest";
import { catalog } from "@/app/components/_components/catalog";
import { pages } from "../../docs/meta.json";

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
