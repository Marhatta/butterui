import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { expectServerMatch, fakeClock, passTime } from "@/tests/helpers";
import { AutosaveField, type AutosaveStatus } from "./autosave-field";

// Lets a test turn on the "Reduce Motion" system setting.
const motionSetting = vi.hoisted(() => ({ reduced: false }));
vi.mock("motion/react", async (original) => ({
  ...(await original<typeof import("motion/react")>()),
  useReducedMotion: () => motionSetting.reduced,
}));
afterEach(() => {
  motionSetting.reduced = false;
});

const nameField = (status: AutosaveStatus, onSave?: (v: string) => void) => (
  <AutosaveField label="Name" status={status} onSave={onSave} />
);
const field = () => screen.getByLabelText<HTMLInputElement>("Name");
const shownStatus = () =>
  field().closest("[data-status]")?.getAttribute("data-status");
const description = () =>
  (field().getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent)
    .join(" ");
const retryButton = () => screen.queryByRole("button", { name: "Retry" });

test.each<[AutosaveStatus, string]>([
  ["idle", ""],
  ["pending", "Saving…"],
  ["success", "Saved"],
  ["error", "Couldn't save"],
])("when %s, the field is described as %j", (status, words) => {
  render(nameField(status));

  expect(shownStatus()).toBe(status);
  expect(description()).toBe(words);
});

test("the label names the field", () => {
  render(nameField("idle"));

  expect(field().tagName).toBe("INPUT");
});

test("saves once typing pauses for 800ms, not on every key", async () => {
  const user = fakeClock();
  const onSave = vi.fn();
  render(nameField("idle", onSave));

  await user.type(field(), "Ada");
  passTime(799);
  expect(onSave).not.toHaveBeenCalled();

  passTime(1);
  expect(onSave).toHaveBeenCalledTimes(1);
  expect(onSave).toHaveBeenCalledWith("Ada");
});

test("debounceMs changes the pause", async () => {
  const user = fakeClock();
  const onSave = vi.fn();
  render(<AutosaveField label="Name" onSave={onSave} debounceMs={300} />);

  await user.type(field(), "A");
  passTime(299);
  expect(onSave).not.toHaveBeenCalled();
  passTime(1);
  expect(onSave).toHaveBeenCalledWith("A");
});

test("saves at once when the field loses focus", async () => {
  const user = fakeClock();
  const onSave = vi.fn();
  render(nameField("idle", onSave));

  await user.type(field(), "Ada");
  await user.tab();

  expect(onSave).toHaveBeenCalledWith("Ada");
  passTime(1000);
  expect(onSave).toHaveBeenCalledTimes(1);
});

test("saves waiting text when the field goes away", async () => {
  const user = fakeClock();
  const onSave = vi.fn();
  const view = render(nameField("idle", onSave));

  await user.type(field(), "Ada");
  view.unmount();

  expect(onSave).toHaveBeenCalledWith("Ada");
});

test("never blocks typing while saving", async () => {
  const user = fakeClock();
  render(nameField("pending"));

  await user.type(field(), "Ada");

  expect(field().value).toBe("Ada");
  expect(field().disabled).toBe(false);
  expect(field().readOnly).toBe(false);
});

test("Retry saves the latest text again and puts focus back in the field", async () => {
  const user = fakeClock();
  const onSave = vi.fn();
  render(
    <AutosaveField
      label="Name"
      status="error"
      onSave={onSave}
      defaultValue="Ada"
    />,
  );

  await user.click(retryButton() as HTMLElement);

  expect(onSave).toHaveBeenCalledWith("Ada");
  expect(document.activeElement).toBe(field());
});

test("Retry is a normal button that does not send a form", async () => {
  const user = fakeClock();
  const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
  render(
    <form onSubmit={(event) => onSubmit(event.nativeEvent as SubmitEvent)}>
      {nameField("error", () => {})}
    </form>,
  );

  await user.click(retryButton() as HTMLElement);

  expect(onSubmit).not.toHaveBeenCalled();
});

test.each<[AutosaveStatus, boolean, boolean]>([
  ["error", true, true],
  ["error", false, false],
  ["pending", true, false],
])("when %s with onSave %s, Retry shows: %s", (status, withSave, shows) => {
  render(nameField(status, withSave ? () => {} : undefined));

  expect(retryButton() !== null).toBe(shows);
});

test("marks the field invalid only while a save has failed", () => {
  const view = render(nameField("error"));
  expect(field().getAttribute("aria-invalid")).toBe("true");

  view.rerender(nameField("success"));
  expect(field().getAttribute("aria-invalid")).toBeNull();
});

test("keeps your own aria-invalid and aria-describedby", () => {
  render(
    <>
      <p id="hint">Your full name</p>
      <AutosaveField
        label="Name"
        status="success"
        aria-invalid
        aria-describedby="hint"
      />
    </>,
  );

  expect(field().getAttribute("aria-invalid")).toBe("true");
  expect(description()).toBe("Your full name Saved");
});

test("screen readers hear each status from one status area", () => {
  fakeClock();
  const view = render(nameField("idle"));
  const area = screen.getByRole("status");
  expect(area.textContent).toBe("");

  view.rerender(nameField("pending"));
  passTime(150);
  expect(screen.getByRole("status")).toBe(area);
  expect(area.textContent).toBe("Saving…");

  view.rerender(nameField("error"));
  passTime(400);
  expect(area.textContent).toBe("Couldn't save");

  view.rerender(nameField("success"));
  expect(area.textContent).toBe("Saved");
  expect(description()).toBe("Saved");
});

test("a very quick save never shows the spinner", () => {
  fakeClock();
  const view = render(nameField("idle"));

  view.rerender(nameField("pending"));
  passTime(100);
  view.rerender(nameField("success"));

  expect(shownStatus()).toBe("success");
});

test("a shown spinner stays long enough to be seen", () => {
  fakeClock();
  const view = render(nameField("idle"));
  view.rerender(nameField("pending"));
  passTime(150);

  view.rerender(nameField("success"));
  passTime(399);
  expect(shownStatus()).toBe("pending");
  passTime(1);
  expect(shownStatus()).toBe("success");
});

test("saving again and again keeps showing Saved, with no flicker", () => {
  fakeClock();
  const view = render(nameField("success"));

  for (let i = 0; i < 5; i++) {
    view.rerender(nameField("pending"));
    passTime(100);
    expect(shownStatus()).toBe("success");
    view.rerender(nameField("success"));
  }
});

test("a retry shows the spinner at once", () => {
  fakeClock();
  const view = render(nameField("error"));

  view.rerender(nameField("pending"));
  passTime(0);

  expect(shownStatus()).toBe("pending");
});

test("the status line keeps its height in every status", () => {
  for (const status of ["idle", "pending", "success", "error"] as const) {
    const view = render(nameField(status, () => {}));
    const line = field().parentElement?.querySelector("div");
    expect(line?.className).toContain("min-h-5");
    view.unmount();
  }
});

test("multiline makes a textarea", () => {
  render(<AutosaveField label="Name" multiline rows={4} />);

  expect(field().tagName).toBe("TEXTAREA");
  expect(field().getAttribute("rows")).toBe("4");
});

test("passes ref and className to the field", () => {
  const ref = createRef<HTMLInputElement | HTMLTextAreaElement>();
  render(<AutosaveField label="Name" ref={ref} className="w-64" />);

  expect(ref.current).toBe(field());
  expect(field().className).toContain("w-64");
});

function Controlled({
  onChange,
  onSave,
}: {
  onChange: () => void;
  onSave: (value: string) => void;
}) {
  const [value, setValue] = useState("");
  return (
    <AutosaveField
      label="Name"
      value={value}
      onChange={(event) => {
        onChange();
        setValue(event.target.value);
      }}
      onSave={onSave}
    />
  );
}

test("works as a controlled field, and your onChange still runs", async () => {
  const user = fakeClock();
  const onSave = vi.fn();
  const onChange = vi.fn();
  render(<Controlled onChange={onChange} onSave={onSave} />);

  await user.type(field(), "ada");
  passTime(800);

  expect(onChange).toHaveBeenCalledTimes(3);
  expect(field().value).toBe("ada");
  expect(onSave).toHaveBeenCalledWith("ada");
});

test("works with register() from a form library such as React Hook Form", async () => {
  const user = fakeClock();
  const onSave = vi.fn();
  // The same four props `register("name")` returns.
  const form = { values: {} as Record<string, string>, touched: false };
  let element: HTMLInputElement | HTMLTextAreaElement | null = null;
  const registered = {
    name: "name",
    ref: (el: HTMLInputElement | HTMLTextAreaElement | null) => {
      element = el;
    },
    onChange: async (event: { target: { name: string; value: string } }) => {
      form.values[event.target.name] = event.target.value;
    },
    onBlur: async () => {
      form.touched = true;
    },
  };
  render(<AutosaveField label="Name" {...registered} onSave={onSave} />);

  await user.type(field(), "Ada");
  await user.tab();

  expect(element).toBe(field());
  expect(form.values.name).toBe("Ada");
  expect(form.touched).toBe(true);
  expect(onSave).toHaveBeenCalledWith("Ada");
});

test("without onSave, it only shows the status you pass", () => {
  fakeClock();
  render(nameField("success"));

  fireEvent.change(field(), { target: { value: "Ada" } });
  act(() => field().blur());

  expect(shownStatus()).toBe("success");
});

test("works with server rendering when Reduce Motion is on", async () => {
  await expectServerMatch(nameField("success"), () => {
    motionSetting.reduced = true;
  });
});
