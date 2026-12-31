import { renderHook } from "@testing-library/react";
import { expect, test } from "vitest";
import { useSheetScrollLock } from "./use-sheet-scroll-lock";

/** Locks a layer, then moves a finger on `touched`. Returns whether the page was stopped. */
function isStopped(layer: HTMLElement, touched: Element, enabled = true) {
  document.body.append(layer);
  renderHook(() => useSheetScrollLock({ current: layer }, enabled));
  const move = new Event("touchmove", { bubbles: true, cancelable: true });
  Object.assign(move, { touches: [{}] });
  touched.dispatchEvent(move);
  layer.remove();
  return move.defaultPrevented;
}

test("a finger on the layer doesn't scroll the page", () => {
  const layer = document.createElement("div");
  expect(isStopped(layer, layer)).toBe(true);
});

test("a list inside it still scrolls", () => {
  const layer = document.createElement("div");
  const list = document.createElement("div");
  list.style.overflowY = "auto";
  Object.defineProperty(list, "scrollHeight", { value: 200 });
  layer.append(list);
  expect(isStopped(layer, list)).toBe(false);
});

test("nothing is stopped when it's off", () => {
  const layer = document.createElement("div");
  expect(isStopped(layer, layer, false)).toBe(false);
});
