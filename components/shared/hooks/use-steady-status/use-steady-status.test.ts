import { renderHook } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { fakeClock, passTime } from "@/tests/helpers";
import { useSteadyStatus } from "./use-steady-status";

// The timing rules for every status-based component are tested here, once.
// Each component's own tests only check that it uses the steady status.
type Status = "idle" | "pending" | "success" | "error";

function setup(first: Status) {
  fakeClock();
  const view = renderHook(
    (props: { status: Status }) => useSteadyStatus(props.status),
    { initialProps: { status: first } },
  );
  const change = (status: Status) => view.rerender({ status });
  return { change, shown: () => view.result.current };
}

test("the spinner shows after 150ms, not before", () => {
  const { change, shown } = setup("idle");

  change("pending");
  passTime(149);
  expect(shown()).toBe("idle");

  passTime(1);
  expect(shown()).toBe("pending");
});

test("a very quick task never shows the spinner", () => {
  const { change, shown } = setup("idle");

  change("pending");
  passTime(100);
  change("success");

  expect(shown()).toBe("success");
});

test("a spinner stays long enough to be seen", () => {
  const { change, shown } = setup("idle");
  change("pending");
  passTime(150);

  change("success");
  passTime(399);
  expect(shown()).toBe("pending");

  passTime(1);
  expect(shown()).toBe("success");
});

test("a retry shows the spinner at once", () => {
  const { change, shown } = setup("error");

  change("pending");
  passTime(0);

  expect(shown()).toBe("pending");
});

test("a status that changes before the delay ends never shows a stale one", () => {
  const { change, shown } = setup("idle");

  change("pending");
  passTime(100);
  change("error");
  passTime(1000);

  expect(shown()).toBe("error");
});

test("a task that was running from the start finishes at once", () => {
  const { change, shown } = setup("pending");
  const timer = vi.spyOn(globalThis, "setTimeout");

  change("success");
  // Browsers turn a large negative wait into a long one. Tests don't, so this
  // checks the wait itself.
  expect(timer).toHaveBeenLastCalledWith(expect.any(Function), 0);

  passTime(0);
  expect(shown()).toBe("success");
});

test("a computer clock that is set back doesn't keep the spinner", () => {
  const { change, shown } = setup("idle");
  change("pending");
  passTime(150);
  vi.setSystemTime(Date.now() - 3_600_000);

  change("success");
  passTime(400);

  expect(shown()).toBe("success");
});
