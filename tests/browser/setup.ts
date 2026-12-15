import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { reducedMotion } from "../motion";
import { setMedia } from "./helpers";
import "./styles.css";

// Tests turn "Reduce Motion" on with `reducedMotion.on = true`.
vi.mock("motion/react", async (original) => ({
  ...(await original<typeof import("motion/react")>()),
  useReducedMotion: () => reducedMotion.on,
}));

// Every test starts with an empty page and Chrome's normal settings.
afterEach(async () => {
  cleanup();
  reducedMotion.on = false;
  await setMedia({ reducedMotion: null, forcedColors: null });
});
