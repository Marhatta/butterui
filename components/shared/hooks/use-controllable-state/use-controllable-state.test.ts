import { act, renderHook } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { useControllableState } from "./use-controllable-state";

// Every component with an open or value prop uses this hook, so it is tested once here.
type Props = { value?: boolean };

function setup(initial: Props) {
  const onChange = vi.fn();
  const view = renderHook(
    (props: Props) => useControllableState(props.value, false, onChange),
    { initialProps: initial },
  );
  return {
    onChange,
    value: () => view.result.current[0],
    set: (next: boolean) => act(() => view.result.current[1](next)),
    rerender: (props: Props) => view.rerender(props),
  };
}

test("without a value, it keeps its own and starts at the default", () => {
  const { value, set, onChange } = setup({});
  expect(value()).toBe(false);

  set(true);

  expect(value()).toBe(true);
  expect(onChange).toHaveBeenCalledWith(true);
});

test("with a value, it follows the value and only asks for changes", () => {
  const { value, set, onChange, rerender } = setup({ value: false });

  set(true);
  expect(value()).toBe(false);
  expect(onChange).toHaveBeenCalledWith(true);

  rerender({ value: true });
  expect(value()).toBe(true);
});

test("if onChange fails, the value still changes and the error is reported", () => {
  const reported = vi.fn();
  vi.stubGlobal("reportError", reported);
  const { value, set, onChange } = setup({});
  onChange.mockImplementation(() => {
    throw new Error("Storage is blocked");
  });

  set(true);

  expect(value()).toBe(true);
  expect(reported).toHaveBeenCalledOnce();
  vi.unstubAllGlobals();
});
