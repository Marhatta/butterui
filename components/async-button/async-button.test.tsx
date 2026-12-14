import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { expectServerMatch, fakeClock, passTime } from "@/tests/helpers";
import { AsyncButton, type AsyncButtonStatus } from "./async-button";

// Lets a test turn on the "Reduce Motion" system setting.
const motionSetting = vi.hoisted(() => ({ reduced: false }));
vi.mock("motion/react", async (original) => ({
  ...(await original<typeof import("motion/react")>()),
  useReducedMotion: () => motionSetting.reduced,
}));
afterEach(() => {
  motionSetting.reduced = false;
});

const saveButton = (status: AsyncButtonStatus, onClick?: () => void) => (
  <AsyncButton status={status} onClick={onClick}>
    Save
  </AsyncButton>
);
const button = () => screen.getByRole<HTMLButtonElement>("button");
const announcement = () => screen.getByRole("status").textContent;

test.each<[AsyncButtonStatus, string]>([
  ["idle", "Save"],
  ["pending", "Working"],
  ["success", "Done"],
  ["error", "Retry"],
])("when %s, the button is called %s", (status, name) => {
  render(saveButton(status));

  expect(screen.getByRole("button", { name })).toBeDefined();
});

test.each<[AsyncButtonStatus, number]>([
  ["idle", 1],
  ["pending", 0],
  ["success", 0],
  ["error", 1],
])("when %s, a click runs onClick %i times", async (status, times) => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(saveButton(status, onClick));

  await user.click(button());

  expect(onClick).toHaveBeenCalledTimes(times);
});

test("works with the keyboard and keeps focus while working", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  const view = render(saveButton("idle", onClick));

  await user.tab();
  await user.keyboard("{Enter}");
  await user.keyboard(" ");
  expect(onClick).toHaveBeenCalledTimes(2);

  view.rerender(saveButton("pending", onClick));
  expect(document.activeElement).toBe(button());
});

test("does not send a form twice", async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();
  render(
    <form onSubmit={onSubmit}>
      <AsyncButton type="submit" status="pending">
        Send
      </AsyncButton>
    </form>,
  );

  await user.click(button());

  expect(onSubmit).not.toHaveBeenCalled();
});

test("tells screen readers what happened", () => {
  fakeClock();
  const view = render(saveButton("idle"));
  expect(announcement()).toBe("");

  view.rerender(saveButton("pending"));
  passTime(150);
  expect(announcement()).toBe("Working");

  view.rerender(saveButton("error"));
  passTime(400);
  expect(announcement()).toBe("Failed. Retry");
});

test("a very quick task never shows the spinner", () => {
  fakeClock();
  const view = render(saveButton("idle"));

  view.rerender(saveButton("pending"));
  passTime(100);
  view.rerender(saveButton("success"));

  expect(button().dataset.status).toBe("success");
});

test("a spinner stays long enough to be seen", () => {
  fakeClock();
  const view = render(saveButton("idle"));
  view.rerender(saveButton("pending"));
  passTime(150);

  view.rerender(saveButton("success"));
  passTime(399);
  expect(button().dataset.status).toBe("pending");

  passTime(1);
  expect(button().dataset.status).toBe("success");
});

test("shows your own words", () => {
  render(
    <AsyncButton status="success" successLabel="Saved">
      Save
    </AsyncButton>,
  );

  expect(screen.getByRole("button", { name: "Saved" })).toBeDefined();
});

test("passes ref and className to the button", () => {
  const ref = createRef<HTMLButtonElement>();
  render(
    <AsyncButton ref={ref} className="w-full">
      Save
    </AsyncButton>,
  );

  expect(ref.current).toBe(button());
  expect(button().classList).toContain("w-full");
});

test("works with server rendering when Reduce Motion is on", async () => {
  await expectServerMatch(saveButton("idle"), () => {
    motionSetting.reduced = true;
  });
});

test("a second click after the task starts does nothing", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  const view = render(saveButton("idle", onClick));

  await user.click(button());
  view.rerender(saveButton("pending", onClick));
  await user.click(button());

  expect(onClick).toHaveBeenCalledTimes(1);
});

test("does not send a form while showing success", async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn((event: { preventDefault: () => void }) =>
    event.preventDefault(),
  );
  render(
    <form onSubmit={onSubmit}>
      <AsyncButton type="submit" status="success">
        Send
      </AsyncButton>
    </form>,
  );

  await user.click(button());

  expect(onSubmit).not.toHaveBeenCalled();
});

test("aria-disabled from your app blocks presses", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(
    <AsyncButton aria-disabled onClick={onClick}>
      Save
    </AsyncButton>,
  );

  await user.click(button());

  expect(onClick).not.toHaveBeenCalled();
});

test("the spinner shows after 150ms, not before", () => {
  fakeClock();
  const view = render(saveButton("idle"));

  view.rerender(saveButton("pending"));
  passTime(149);
  expect(button().dataset.status).toBe("idle");

  passTime(1);
  expect(button().dataset.status).toBe("pending");
});

test("a retry shows the spinner at once", () => {
  fakeClock();
  const view = render(saveButton("error"));

  view.rerender(saveButton("pending"));
  passTime(0);

  expect(button().dataset.status).toBe("pending");
});

test("tells screen readers about success, and is silent at idle", () => {
  fakeClock();
  const view = render(saveButton("idle"));

  view.rerender(saveButton("pending"));
  passTime(150);
  view.rerender(saveButton("success"));
  passTime(400);
  expect(announcement()).toBe("Done");

  view.rerender(saveButton("idle"));
  expect(announcement()).toBe("");
});

test("idle, pending, success, idle ends on idle with no late change", () => {
  fakeClock();
  const view = render(saveButton("idle"));

  view.rerender(saveButton("pending"));
  passTime(150);
  view.rerender(saveButton("success"));
  view.rerender(saveButton("idle"));
  passTime(1000);

  expect(button().dataset.status).toBe("idle");
});

test("idle, pending, error, pending, success ends on success", () => {
  fakeClock();
  const view = render(saveButton("idle"));

  view.rerender(saveButton("pending"));
  passTime(150);
  view.rerender(saveButton("error"));
  passTime(400);
  view.rerender(saveButton("pending"));
  passTime(0);
  expect(button().dataset.status).toBe("pending");

  view.rerender(saveButton("success"));
  passTime(400);
  expect(button().dataset.status).toBe("success");
  passTime(1000);
  expect(button().dataset.status).toBe("success");
});

test("a status that changes before the delay ends never shows a stale one", () => {
  fakeClock();
  const view = render(saveButton("idle"));

  view.rerender(saveButton("pending"));
  passTime(100);
  view.rerender(saveButton("error"));
  passTime(1000);

  expect(button().dataset.status).toBe("error");
});
