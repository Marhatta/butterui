import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { reducedMotion } from "./motion";

// Tests turn "Reduce Motion" on with `reducedMotion.on = true`.
vi.mock("motion/react", async (original) => ({
  ...(await original<typeof import("motion/react")>()),
  useReducedMotion: () => reducedMotion.on,
}));

// Every test starts with an empty page, a real clock and no fake globals.
afterEach(() => {
  cleanup();
  reducedMotion.on = false;
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
