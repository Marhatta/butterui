import type { BrowserCommand } from "vitest/node";

type Media = {
  reducedMotion?: "reduce" | null;
  forcedColors?: "active" | null;
};

// null puts a setting back to normal.
// Chrome settings that only the test runner can change, such as the "Reduce
// Motion" and "High contrast" system settings. Tests call this as
// `commands.emulateMedia(...)`, imported from "vitest/browser".
export const emulateMedia: BrowserCommand<[Media]> = ({ page }, media) =>
  page.emulateMedia(media);

declare module "vitest/browser" {
  interface BrowserCommands {
    emulateMedia(media: Media): Promise<void>;
  }
}
