import type { BrowserCommand } from "vitest/node";

type Media = {
  reducedMotion?: "reduce" | null;
  forcedColors?: "active" | null;
};

// Chrome settings that only the test runner can change, such as the "Reduce
// Motion" and "High contrast" system settings. null puts one back to normal.
// Tests reach this through `setMedia` in ./helpers.ts.
export const emulateMedia: BrowserCommand<[Media]> = ({ page }, media) =>
  page.emulateMedia(media);

declare module "vitest/browser" {
  interface BrowserCommands {
    emulateMedia(media: Media): Promise<void>;
  }
}
