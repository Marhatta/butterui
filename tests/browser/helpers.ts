import axe from "axe-core";
import { expect } from "vitest";
import { commands } from "vitest/browser";

/** Fails if axe finds an accessibility problem inside `root`. */
export async function expectNoViolations(root: Element) {
  const { violations } = await axe.run(root, {
    runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"],
  });
  expect(violations.map((violation) => violation.id)).toEqual([]);
}

/**
 * Turns Chrome's "Reduce Motion" or "High contrast" setting on (or back off
 * with null), then waits one frame. The page hears about the change on its
 * next frame, so a component rendered before that would still see the old
 * setting. CSS such as `motion-reduce:` follows this. Motion's JavaScript
 * reads `reducedMotion` from tests/motion.ts instead.
 */
export async function setMedia(
  media: Parameters<typeof commands.emulateMedia>[0],
) {
  await commands.emulateMedia(media);
  await new Promise(requestAnimationFrame);
}
