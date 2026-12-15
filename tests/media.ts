import { commands } from "vitest/browser";

type Media = Parameters<typeof commands.emulateMedia>[0];

/**
 * Turns Chrome's "Reduce Motion" or "High contrast" setting on (or back off
 * with null), then waits one frame. The page hears about the change on its
 * next frame, so a component rendered before that would still see the old
 * setting.
 */
export async function setMedia(media: Media) {
  await commands.emulateMedia(media);
  await new Promise(requestAnimationFrame);
}
