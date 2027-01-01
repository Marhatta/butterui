import { renderHook } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { useSheetDrag } from "./use-sheet-drag";

test("a panel can't be pulled down, so it gets nothing to drag", () => {
  const { result } = renderHook(() => useSheetDrag(false, vi.fn()));
  expect(result.current.sheetProps).toEqual({});
  expect(result.current.startDrag).toBeUndefined();
});

test("a sheet closes after a long pull or a quick flick, not a small one", () => {
  const onClose = vi.fn();
  const { result } = renderHook(() => useSheetDrag(true, onClose));
  const letGo = (distance: number, speed: number) =>
    result.current.sheetProps.onDragEnd?.(null, {
      point: { x: 0, y: distance },
      delta: { x: 0, y: 0 },
      offset: { x: 0, y: distance },
      velocity: { x: 0, y: speed },
    });

  letGo(30, 100);
  expect(onClose).toHaveBeenCalledTimes(0);
  letGo(200, 0);
  expect(onClose).toHaveBeenCalledTimes(1);
  letGo(20, 900);
  expect(onClose).toHaveBeenCalledTimes(2);
});
