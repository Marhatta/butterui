import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { expect, test, vi } from "vitest";
import { expectServerMatch, fakeClock, passTime } from "@/tests/helpers";
import { reducedMotion } from "@/tests/motion";
import { AsyncButton, type AsyncButtonStatus } from "./async-button";

const saveButton = (status: AsyncButtonStatus, onClick?: () => void) => (
  <AsyncButton status={status} onClick={onClick}>
    Save
  </AsyncButton>
);
const button = () => screen.getByRole<HTMLButtonElement>("button");
const announcement = () => screen.getByRole("status").textContent;

for (const [status, name] of [
  ["idle", "Save"],
  ["pending", "Working"],
  ["success", "Done"],
  ["error", "Retry"],
] as [AsyncButtonStatus, string][]) {
  test(`when ${status}, the button is called ${name}`, () => {
    render(saveButton(status));

    expect(screen.getByRole("button", { name })).toBeDefined();
  });
}

for (const [status, times] of [
  ["idle", 1],
  ["pending", 0],
  ["success", 0],
  ["error", 1],
] as [AsyncButtonStatus, number][]) {
  test(`when ${status}, a click runs onClick ${times} times`, async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(saveButton(status, onClick));

    await user.click(button());

    expect(onClick).toHaveBeenCalledTimes(times);
  });
}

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
    reducedMotion.on = true;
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
