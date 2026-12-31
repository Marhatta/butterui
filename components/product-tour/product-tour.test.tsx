import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import { expectServerMatch } from "@/tests/helpers";
import { reducedMotion } from "@/tests/motion";
import {
  ProductTour,
  type ProductTourProps,
  TourButton,
  type TourStep,
  useTour,
} from "./product-tour";

beforeEach(() => {
  // jsdom doesn't draw anything, so it says every element is hidden.
  Element.prototype.getClientRects = () => [{}] as unknown as DOMRectList;
  Element.prototype.scrollIntoView = () => {};
  document.elementsFromPoint = () => [];
  // Cards close at once, so tests don't wait for them.
  reducedMotion.on = true;
});

const STEPS: TourStep[] = [
  { id: "one", title: "First", content: "Hello" },
  { id: "two", title: "Second", target: "#save" },
  { id: "three", title: "Third" },
];

/** A page with a button, a field and a tour that's open. */
function Page(props: Partial<ProductTourProps>) {
  return (
    <>
      <button type="button" id="save">
        Save
      </button>
      <input id="name" aria-label="Name" />
      <ProductTour steps={STEPS} defaultOpen {...props} />
    </>
  );
}

/** An app that opens the tour with a button. */
function Again() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Start
      </button>
      <ProductTour steps={STEPS} open={open} onOpenChange={setOpen} />
    </>
  );
}

/** An app whose own button also moves the tour. */
function Both() {
  const [step, setStep] = useState("one");
  return (
    <>
      <button type="button" id="go" onClick={() => setStep("two")}>
        Go
      </button>
      <ProductTour
        defaultOpen
        steps={[
          { id: "one", title: "One", target: "#go", waitFor: "click" },
          { id: "two", title: "Two" },
          { id: "three", title: "Three" },
        ]}
        step={step}
        onStepChange={setStep}
      />
    </>
  );
}

/** Your own button in a step. */
function Jump() {
  const { goTo } = useTour();
  return <TourButton onClick={() => goTo("three")}>Jump</TourButton>;
}

const card = (title: string) => screen.findByRole("dialog", { name: title });
const button = (name: string) => screen.getByRole("button", { name });

async function openTour(props: Partial<ProductTourProps> = {}) {
  const user = userEvent.setup();
  render(<Page {...props} />);
  const first = props.steps?.[0] ?? STEPS[0];
  await card(first?.title as string);
  return user;
}

test("Next and Back go through the steps", async () => {
  const user = await openTour();
  expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
  await user.click(button("Next"));
  await card("Second");
  await user.click(button("Back"));
  await card("First");
});

test("the last step finishes the tour", async () => {
  const onFinish = vi.fn();
  const onOpenChange = vi.fn();
  const user = await openTour({ defaultStep: "one", onFinish, onOpenChange });
  await user.click(button("Next"));
  await card("Second");
  await user.click(button("Next"));
  await card("Third");
  expect(screen.queryByRole("button", { name: "Skip tour" })).toBeNull();
  await user.click(button("Done"));

  expect(onFinish).toHaveBeenCalledOnce();
  expect(onOpenChange).toHaveBeenCalledWith(false);
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("one step without a target is a plain message", async () => {
  const onFinish = vi.fn();
  render(<Page steps={[{ id: "news", title: "News" }]} onFinish={onFinish} />);

  await screen.findByRole("dialog", { name: "News" });
  expect(screen.queryByText("1 of 1")).toBeNull();
  expect(screen.queryByRole("button", { name: "Skip tour" })).toBeNull();

  await userEvent.click(screen.getByRole("button", { name: "Done" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(onFinish).toHaveBeenCalledOnce();
});

for (const how of ["Skip tour", "Escape"]) {
  test(`${how} closes the tour without finishing it`, async () => {
    const onFinish = vi.fn();
    const user = await openTour({ onFinish });
    if (how === "Escape") await user.keyboard("{Escape}");
    else await user.click(button(how));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onFinish).not.toHaveBeenCalled();
  });
}

test("the arrow keys go forward and back", async () => {
  const user = await openTour();
  await user.keyboard("{ArrowRight}");
  await card("Second");
  await user.keyboard("{ArrowLeft}");
  await card("First");
});

test("it starts at the step people left at", async () => {
  render(<Page defaultStep="three" />);
  await card("Third");
});

test("it starts at the first step when the saved one is gone", async () => {
  render(<Page defaultStep="removed-last-month" />);
  await card("First");
});

test("the app can keep the step, and jump", async () => {
  const onStepChange = vi.fn();
  const { rerender } = render(<Page step="one" onStepChange={onStepChange} />);
  await card("First");
  await userEvent.click(button("Next"));
  expect(onStepChange).toHaveBeenCalledWith("two");
  // The app didn't change it, so it stays.
  await card("First");
  rerender(<Page step="three" onStepChange={onStepChange} />);
  await card("Third");
});

test("it starts over when it opens again", async () => {
  render(<Again />);
  await card("First");
  await userEvent.click(button("Next"));
  await card("Second");
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await userEvent.click(button("Start"));
  await card("First");
});

test("a click step moves on when people press the target", async () => {
  const user = await openTour({
    steps: [
      { id: "press", title: "Press", target: "#save", waitFor: "click" },
      { id: "after", title: "After" },
    ],
  });
  // Focus is on the target, so Enter presses it.
  expect(document.activeElement).toBe(button("Save"));
  await user.keyboard("{Enter}");
  await card("After");
});

test("on a click step, Next presses the target for people", async () => {
  const events: string[] = [];
  const log = (event: Event) => events.push(event.type);
  const user = await openTour({
    steps: [
      { id: "press", title: "Press", target: "#save", waitFor: "click" },
      { id: "after", title: "After" },
      { id: "end", title: "End" },
    ],
  });
  for (const type of ["pointerdown", "click"])
    button("Save").addEventListener(type, log);
  await user.click(button("Next"));
  await card("After");
  expect(events).toEqual(["pointerdown", "click"]);
});

test("with click-only, Next waits, and never presses the target", async () => {
  const onPress = vi.fn();
  const user = await openTour({
    steps: [
      { id: "pay", title: "Pay", target: "#save", waitFor: "click-only" },
      { id: "after", title: "After" },
    ],
  });
  button("Save").addEventListener("click", onPress);
  screen.getByText("Press it yourself to go on.");
  await user.click(button("Next"));
  expect(onPress).not.toHaveBeenCalled();
  await card("Pay");
  // Next brings them to the target, and their own press goes on.
  expect(document.activeElement).toBe(button("Save"));
  await user.keyboard("{Enter}");
  await card("After");
  expect(onPress).toHaveBeenCalledOnce();
});

test("with click-only, a target that's missing or can't be pressed doesn't stop the tour", async () => {
  const user = await openTour({
    steps: [
      { id: "gone", title: "Gone", target: "#nope", waitFor: "click-only" },
      { id: "off", title: "Off", target: "#save", waitFor: "click-only" },
      { id: "after", title: "After" },
    ],
  });
  (button("Save") as HTMLButtonElement).disabled = true;
  await user.click(button("Next"));
  await card("Off");
  await user.click(button("Next"));
  await card("After");
});

test("a disabled target doesn't stop the tour", async () => {
  const user = await openTour({
    steps: [
      { id: "press", title: "Press", target: "#save", waitFor: "click" },
      { id: "after", title: "After" },
    ],
  });
  (button("Save") as HTMLButtonElement).disabled = true;
  await user.click(button("Next"));
  await card("After");
});

test("on the last step, Done doesn't press the target", async () => {
  const onPress = vi.fn();
  const user = await openTour({
    steps: [{ id: "press", title: "Press", target: "#save", waitFor: "click" }],
  });
  button("Save").addEventListener("click", onPress);
  await user.click(button("Done"));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(onPress).not.toHaveBeenCalled();
});

test("a step can wait for the app, and then goes on by itself", async () => {
  let isSent = false;
  const user = await openTour({
    steps: [
      { id: "send", title: "Send", waitFor: () => isSent, hint: "Send it" },
      { id: "after", title: "After" },
    ],
  });
  expect(button("Next").getAttribute("aria-disabled")).toBe("true");
  screen.getByText("Send it");
  await user.click(button("Next"));
  await card("Send");
  isSent = true;
  await card("After");
  // It's already done, so going back doesn't send people on again.
  await user.click(button("Back"));
  await card("Send");
  await waitFor(() =>
    expect(button("Next").getAttribute("aria-disabled")).toBeNull(),
  );
  await user.click(button("Next"));
  await card("After");
});

test("focus goes back to what had it before the tour", async () => {
  const view = render(<Page open={false} />);
  button("Save").focus();
  view.rerender(<Page open />);
  await card("First");
  expect(document.activeElement).not.toBe(button("Save"));
  view.rerender(<Page open={false} />);
  await waitFor(() => expect(document.activeElement).toBe(button("Save")));
});

test("a click step doesn't skip one when the app moves the tour too", async () => {
  render(<Both />);
  await card("One");
  await userEvent.click(button("Go"));
  await card("Two");
  await act(() => new Promise((done) => setTimeout(done, 50)));
  await card("Two");
});

test("a value step unlocks Next once the field is filled in", async () => {
  const user = await openTour({
    steps: [
      { id: "type", title: "Type", target: "#name", waitFor: "value" },
      { id: "after", title: "After" },
    ],
  });
  const next = button("Next");
  expect(next.getAttribute("aria-disabled")).toBe("true");
  await user.click(next);
  // It brings people to the field instead.
  expect(document.activeElement).toBe(screen.getByLabelText("Name"));
  await user.keyboard("Maya");
  await waitFor(() => expect(next.getAttribute("aria-disabled")).toBeNull());
  await user.click(next);
  await card("After");
});

test("a missing target doesn't stop the tour", async () => {
  const user = await openTour({
    steps: [
      { id: "gone", title: "Gone", target: "#nope", waitFor: "click" },
      { id: "after", title: "After" },
    ],
  });
  await user.click(button("Next"));
  await card("After");
});

test("prepare runs before the step, and is undone after it", async () => {
  const events: string[] = [];
  const user = await openTour({
    steps: [
      { id: "one", title: "First" },
      {
        id: "menu",
        title: "Menu",
        prepare: () => {
          events.push("open");
          return () => events.push("close");
        },
      },
      { id: "three", title: "Third", prepare: () => void events.push("next") },
    ],
  });
  expect(events).toEqual([]);
  await user.click(button("Next"));
  await card("Menu");
  expect(events).toEqual(["open"]);
  await user.click(button("Next"));
  await card("Third");
  expect(events).toEqual(["open", "close", "next"]);
});

test("prepare is undone when the tour closes", async () => {
  const undo = vi.fn();
  const user = await openTour({
    steps: [{ id: "one", title: "First", prepare: async () => undo }],
  });
  await user.keyboard("{Escape}");
  await waitFor(() => expect(undo).toHaveBeenCalledOnce());
});

/** Something slow that a test can finish by hand. */
function slow() {
  let finish = () => {};
  const work = new Promise<void>((resolve) => {
    finish = resolve;
  });
  return { prepare: () => work, finish: () => act(async () => finish()) };
}

const pause = (ms: number) =>
  act(() => new Promise((resolve) => setTimeout(resolve, ms)));

test("the card stays and says so while a slow step loads", async () => {
  const { prepare, finish } = slow();
  const user = await openTour({
    steps: [
      { id: "one", title: "First" },
      { id: "two", title: "Second", prepare },
      { id: "three", title: "Third" },
    ],
  });
  await user.click(button("Next"));
  expect(screen.queryByText("Loading…")).toBeNull();
  // Longer than a missing target may take, so it must not show too early.
  await pause(500);
  await card("First");
  screen.getByText("Loading…");
  // Another press doesn't skip the step that's loading.
  await user.click(button("Next"));
  await finish();
  await card("Second");
  expect(screen.queryByText("Loading…")).toBeNull();
});

test("a quick step never says that it's loading", async () => {
  const user = await openTour({
    steps: [
      { id: "one", title: "First" },
      { id: "two", title: "Second", prepare: async () => {} },
    ],
  });
  await user.click(button("Next"));
  await card("Second");
  await pause(200);
  expect(screen.queryByText("Loading…")).toBeNull();
});

test("a slow first step shows a loading card, and people can leave", async () => {
  const { prepare, finish } = slow();
  const user = userEvent.setup();
  const steps = [{ id: "one", title: "First", prepare }];
  const view = render(<Page steps={steps} />);
  await card("Loading…");
  expect(screen.queryByRole("button", { name: "Done" })).toBeNull();
  await finish();
  await card("First");
  view.unmount();

  render(
    <Page steps={[{ id: "one", title: "First", prepare: slow().prepare }]} />,
  );
  await card("Loading…");
  await user.click(button("Skip tour"));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("a step says when the app is working on it, and asks again if that fails", async () => {
  let answer: boolean | "pending" = false;
  await openTour({
    steps: [
      { id: "send", title: "Send", waitFor: () => answer, hint: "Send it" },
      { id: "after", title: "After" },
    ],
  });
  screen.getByText("Send it");
  answer = "pending";
  await screen.findByText("Working on it…");
  expect(button("Next").getAttribute("aria-disabled")).toBe("true");
  answer = false;
  await screen.findByText("Send it");
  answer = "pending";
  await screen.findByText("Working on it…");
  answer = true;
  await card("After");
});

const failing = (what: string) => () => {
  throw new Error(what);
};

// React takes the whole app off the page when something in it fails.
for (const [what, step] of [
  ["a selector that isn't valid", { target: "#1" }],
  ["a target function that fails", { target: failing("target") }],
  ["a prepare that fails", { prepare: failing("prepare") }],
  ["an undo that fails", { prepare: () => failing("undo") }],
  ["a waitFor that fails", { waitFor: failing("waitFor") }],
] as [string, Partial<TourStep>][]) {
  test(`${what} doesn't break the app, and is reported once`, async () => {
    const report = vi.fn();
    vi.stubGlobal("reportError", report);
    const user = await openTour({
      steps: [
        { id: "one", title: "First" },
        { id: "two", title: "Second", ...step },
        { id: "three", title: "Third" },
      ],
    });
    await user.click(button("Next"));
    await card("Second");
    await user.click(button("Next"));
    await card("Third");
    button("Save");
    expect(report).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });
}

test("prepare can return another library's promise", async () => {
  let finish = () => {};
  const promise = {
    // biome-ignore lint/suspicious/noThenProperty: that's what makes it a promise
    then: (done: () => void) => {
      finish = done;
    },
  } as Promise<unknown>;
  const user = await openTour({
    steps: [
      { id: "one", title: "First" },
      { id: "two", title: "Second", prepare: () => promise },
    ],
  });
  await user.click(button("Next"));
  await screen.findByText("Loading…");
  await act(async () => finish());
  await card("Second");
});

test("jumping to a step that isn't there does nothing, and says so", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const user = await openTour({
    steps: [
      { id: "one", title: "First", actions: <Jump /> },
      { id: "two", title: "Second" },
    ],
  });
  await user.click(button("Jump"));
  expect(log.mock.calls.at(-1)?.[0]).toContain('no step with the id "three"');
  await card("First");
  log.mockRestore();
});

test("text from people is only ever text", async () => {
  const text = "<img src=x onerror=alert(1)>";
  await openTour({ steps: [{ id: "one", title: text, content: text }] });
  expect(document.querySelector("img")).toBeNull();
});

test("opening and closing it many times leaves nothing behind", async () => {
  const added = vi.spyOn(window, "addEventListener");
  const removed = vi.spyOn(window, "removeEventListener");
  const mine = (calls: unknown[][]) =>
    calls.filter(([type]) =>
      ["keydown", "focusin", "click"].includes(type as string),
    ).length;
  const view = render(<Page open={false} />);
  const before = mine(added.mock.calls) - mine(removed.mock.calls);
  for (let time = 0; time < 20; time++) {
    view.rerender(<Page open />);
    view.rerender(<Page open={false} />);
  }
  view.rerender(<Page open />);
  await card("First");
  view.unmount();
  expect(document.querySelector("[data-tour-layer]")).toBeNull();
  expect(mine(added.mock.calls) - mine(removed.mock.calls)).toBe(before);
  added.mockRestore();
  removed.mockRestore();
});

test("your own buttons can move the tour", async () => {
  const user = await openTour({
    steps: [
      { id: "one", title: "First", actions: <Jump /> },
      ...STEPS.slice(1),
    ],
  });
  expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
  await user.click(button("Jump"));
  await card("Third");
});

test("Tab stays in the card, and focus goes back at the end", async () => {
  const user = userEvent.setup();
  const view = render(<Page defaultOpen={false} open={false} />);
  button("Save").focus();
  view.rerender(<Page open />);
  await card("First");
  await waitFor(() => expect(document.activeElement).toBe(button("Next")));
  await user.tab();
  expect(document.activeElement).toBe(button("Skip tour"));
  await user.tab();
  expect(document.activeElement).toBe(button("Next"));
  view.rerender(<Page open={false} />);
  await waitFor(() => expect(document.activeElement).toBe(button("Save")));
});

test("pressing Next doesn't close a menu that listens for presses outside", async () => {
  const outside = vi.fn();
  document.addEventListener("pointerdown", outside);
  document.addEventListener("focusin", outside);
  const user = await openTour();
  outside.mockClear();
  await user.click(button("Next"));
  await card("Second");
  expect(outside).not.toHaveBeenCalled();
  document.removeEventListener("pointerdown", outside);
  document.removeEventListener("focusin", outside);
});

test("props and ref go to the card", async () => {
  const ref = vi.fn();
  render(<ProductTour steps={STEPS} defaultOpen data-x="1" ref={ref} />);
  const dialog = await card("First");
  expect(dialog.getAttribute("data-x")).toBe("1");
  expect(ref).toHaveBeenCalledWith(dialog);
});

test("works in strict mode", async () => {
  render(
    <StrictMode>
      <Page />
    </StrictMode>,
  );
  await card("First");
  await userEvent.click(button("Next"));
  await card("Second");
  expect(screen.getAllByRole("dialog")).toHaveLength(1);
});

test("the server and the browser agree when it starts open", async () => {
  await expectServerMatch(<Page />, () => {});
});

test("your ref is only called when the card comes and goes", async () => {
  const ref = vi.fn();
  const tour = (open: boolean) => (
    <ProductTour ref={ref} steps={STEPS} open={open} />
  );
  const { rerender } = render(tour(true));
  const first = await card("First");
  rerender(tour(true));
  expect(ref.mock.calls).toEqual([[first]]);
  rerender(tour(false));
  await waitFor(() => expect(ref).toHaveBeenLastCalledWith(null));
});
