import { expect, test } from "vitest";
import { safeHref } from "./safe-href";

test("normal and site links are kept", () => {
  expect(safeHref("https://example.com/a")).toBe("https://example.com/a");
  expect(safeHref("/docs#top")).toBe("/docs#top");
  expect(safeHref("mailto:hi@example.com")).toBe("mailto:hi@example.com");
});

test("links that run code are left out, even with spaces or capitals", () => {
  expect(safeHref("javascript:alert(1)")).toBeUndefined();
  expect(safeHref("  JaVaScRiPt:alert(1)")).toBeUndefined();
  expect(safeHref("java\nscript:alert(1)")).toBeUndefined();
  expect(safeHref("data:text/html,<b>")).toBeUndefined();
  expect(safeHref("vbscript:x")).toBeUndefined();
});

test("nothing in gives nothing out", () => {
  expect(safeHref(undefined)).toBeUndefined();
  expect(safeHref("")).toBeUndefined();
});
