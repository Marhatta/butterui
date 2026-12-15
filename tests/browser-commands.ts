import type { BrowserCommand } from "vitest/node";

// Chrome settings that only the test runner can change, such as the "Reduce
// Motion" and "High contrast" system settings. Tests call them through
// `commands.emulateMedia(...)` from "vitest/browser".
type Media = {
  reducedMotion?: "reduce" | "no-preference";
  forcedColors?: "active" | "none";
};

export const emulateMedia: BrowserCommand<[Media]> = ({ page }, media) =>
  page.emulateMedia(media);
