import type { emulateMedia } from "./browser-commands";

declare module "vitest/browser" {
  interface BrowserCommands {
    emulateMedia: typeof emulateMedia extends (
      ctx: never,
      ...args: infer A
    ) => infer R
      ? (...args: A) => R
      : never;
  }
}
