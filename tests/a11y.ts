import axe from "axe-core";
import { expect } from "vitest";

/** Fails if axe finds an accessibility problem inside `root`. */
export async function expectNoViolations(root: Element) {
  const { violations } = await axe.run(root, {
    runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"],
  });
  expect(violations.map((violation) => violation.id)).toEqual([]);
}
