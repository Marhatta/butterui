import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Every test starts with an empty page, a real clock and no fake globals.
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
