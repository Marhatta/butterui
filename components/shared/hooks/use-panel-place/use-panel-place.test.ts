import { renderHook } from "@testing-library/react";
import { expect, test } from "vitest";
import { usePanelPlace } from "./use-panel-place";

/** A button at a place on a screen of the given size. */
function place(
  screen: { width: number; height: number },
  box: { left: number; top: number; size?: number },
) {
  const size = box.size ?? 40;
  Object.defineProperty(document.documentElement, "clientWidth", {
    value: screen.width,
    configurable: true,
  });
  Object.defineProperty(document.documentElement, "clientHeight", {
    value: screen.height,
    configurable: true,
  });
  const button = document.createElement("button");
  button.getBoundingClientRect = () =>
    new DOMRect(box.left, box.top, size, size);
  const ref = { current: button };
  return renderHook(() => usePanelPlace(ref)).result.current;
}

test("a narrow screen gets a sheet", () => {
  expect(place({ width: 390, height: 800 }, { left: 300, top: 10 })).toEqual({
    kind: "sheet",
  });
});

test("a button on the right gets a panel that ends where it ends, below it", () => {
  const position = place({ width: 1200, height: 900 }, { left: 1100, top: 10 });
  expect(position).toMatchObject({
    kind: "panel",
    style: { left: 740, width: 400, top: 58 },
  });
});

test("a panel never sticks out of the screen", () => {
  const position = place({ width: 1200, height: 900 }, { left: 1190, top: 10 });
  if (position?.kind !== "panel") throw new Error("expected a panel");
  expect(position.style.left + position.style.width).toBeLessThanOrEqual(
    1200 - 16,
  );
});

test("a button near the bottom opens the panel upwards", () => {
  const position = place({ width: 1200, height: 800 }, { left: 100, top: 740 });
  if (position?.kind !== "panel") throw new Error("expected a panel");
  expect(position.style.top).toBeUndefined();
  expect(position.style.bottom).toBeDefined();
});
