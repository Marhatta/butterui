import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoViolations, setMedia } from "@/tests/browser/helpers";
import { GhostField } from "./ghost-field";

const field = page.getByLabelText("Note");
const ghost = () =>
  document.querySelector("[data-ghost-text]") as HTMLElement | null;

/** Where the same text really ends, measured with a plain copy of it. */
function textEnd(element: HTMLElement, text: string) {
  const style = getComputedStyle(element);
  // Not a canvas: it spaces some letters differently from text on the page.
  const copy = document.createElement("span");
  copy.textContent = text;
  copy.style.font = style.font;
  copy.style.letterSpacing = style.letterSpacing;
  copy.style.position = "absolute";
  copy.style.whiteSpace = "pre";
  document.body.append(copy);
  const { width } = copy.getBoundingClientRect();
  copy.remove();

  return (
    element.getBoundingClientRect().left +
    Number.parseFloat(style.borderLeftWidth) +
    Number.parseFloat(style.paddingLeft) +
    width -
    element.scrollLeft
  );
}

for (const theme of ["light", "dark"]) {
  test(`passes axe in ${theme} mode, with a suggestion showing`, async () => {
    const { container } = render(
      <div className={`${theme} bg-butterui-background p-4`}>
        <GhostField label="Note" defaultValue="Hi" suggestion="Hi there" />
        <GhostField label="Long note" multiline />
      </div>,
    );
    await userEvent.click(field);
    expect(ghost()).not.toBeNull();

    await expectNoViolations(container);
  });
}

for (const className of [
  "",
  "h-14 px-6 font-mono text-lg tracking-wide ml-8",
]) {
  test(`the suggestion starts where the text ends, with class "${className}"`, async () => {
    render(
      <GhostField
        label="Note"
        defaultValue="Hello big"
        suggestion="Hello big world"
        className={className}
      />,
    );
    await userEvent.click(field);

    const input = field.element() as HTMLInputElement;
    const box = ghost()?.getBoundingClientRect() as DOMRect;
    const around = input.getBoundingClientRect();
    expect(box.left).toBeCloseTo(textEnd(input, "Hello big"), 0);
    const above = box.top - around.top;
    const below = around.bottom - box.bottom;
    expect(Math.abs(above - below)).toBeLessThanOrEqual(1);
  });
}

test("follows a field that scrolled sideways", async () => {
  const text = "A long line that does not fit in a small field";
  render(
    <GhostField
      label="Note"
      defaultValue={text}
      suggestion={`${text}!`}
      className="w-40"
    />,
  );
  await userEvent.click(field);
  await userEvent.keyboard("{End}");

  const input = field.element() as HTMLInputElement;
  expect(input.scrollLeft).toBeGreaterThan(0);
  expect(ghost()?.getBoundingClientRect().left).toBeCloseTo(
    textEnd(input, text),
    0,
  );
});

test("wraps like a textarea that has a scrollbar", async () => {
  const text = "Some words that wrap over lines. ".repeat(12).trim();
  render(
    <GhostField
      multiline
      label="Note"
      defaultValue={text}
      suggestion={`${text} ok`}
      className="w-56"
    />,
  );
  const area = field.element() as HTMLTextAreaElement;
  await userEvent.click(field);
  await userEvent.keyboard("{Control>}{End}{/Control}");
  await expect.poll(ghost).not.toBeNull();

  const layer = ghost()?.closest("[aria-hidden]") as HTMLElement;
  expect(area.scrollTop).toBeGreaterThan(0);
  expect(layer.scrollTop).toBe(area.scrollTop);
  expect(layer.scrollHeight).toBe(area.scrollHeight);
});

test("on a right-to-left page, the suggestion never covers the text", async () => {
  render(
    <div dir="rtl">
      <GhostField
        label="Note"
        defaultValue="Hello big"
        suggestion="Hello big world"
      />
    </div>,
  );
  await userEvent.click(field);

  const copy = document.querySelector(
    "[aria-hidden] .invisible",
  ) as HTMLElement;
  expect(ghost()?.getBoundingClientRect().right).toBeCloseTo(
    copy.getBoundingClientRect().left,
    0,
  );
});

test("after a long suggestion is accepted, the end stays in view", async () => {
  render(
    <GhostField
      label="Note"
      defaultValue="Hello"
      suggestion="Hello to everyone who reads this very long line"
      className="w-40"
    />,
  );
  await userEvent.click(field);
  await userEvent.tab();

  const input = field.element() as HTMLInputElement;
  await expect.element(field).toHaveFocus();
  expect(input.selectionStart).toBe(input.value.length);
  expect(input.scrollLeft).toBeGreaterThan(0);
});

test("Undo takes back only the accepted words, then the typing", async () => {
  render(<GhostField label="Note" suggestion="hello world" />);
  await userEvent.click(field);
  // One letter, because Chrome may undo a longer word in several steps.
  await userEvent.keyboard("h");
  await userEvent.tab();
  await expect.element(field).toHaveValue("hello world");

  await userEvent.keyboard("{Control>}z{/Control}");
  await expect.element(field).toHaveValue("h");
  await userEvent.keyboard("{Control>}z{/Control}");
  await expect.element(field).toHaveValue("");
});

test("a mouse click goes through the faint words to the field", async () => {
  render(<GhostField label="Note" defaultValue="Hi" suggestion="Hi there" />);
  await userEvent.click(field);

  const box = ghost()?.getBoundingClientRect() as DOMRect;
  const hit = document.elementFromPoint(box.left + 10, box.top + 5);

  expect(hit).toBe(field.element());
});

test("on a right-to-left page, the end also stays in view", async () => {
  render(
    <div dir="rtl">
      <GhostField
        label="Note"
        defaultValue="שלום"
        suggestion="שלום לכל מי שקורא את השורה הארוכה מאוד הזאת"
        className="w-40"
      />
    </div>,
  );
  await userEvent.click(field);
  await userEvent.tab();

  expect((field.element() as HTMLInputElement).scrollLeft).toBeLessThan(0);
});

test("Tab shows a focus ring", async () => {
  render(<GhostField label="Note" />);
  await userEvent.tab();

  await expect.element(field).toHaveFocus();
  await expect.element(field).not.toHaveStyle({ outlineStyle: "none" });
});

test("in high contrast mode, the suggestion looks different from the text", async () => {
  await setMedia({ forcedColors: "active" });
  render(<GhostField label="Note" defaultValue="Hi" suggestion="Hi there" />);
  await userEvent.click(field);

  const color = getComputedStyle(ghost() as HTMLElement).color;
  expect(color).not.toBe(getComputedStyle(field.element()).color);
  await expect.element(field).not.toHaveStyle({ borderTopWidth: "0px" });
});

const LONG =
  "Hello, thank you for the photo. We will send you a new one today.";
const words = () => ghost()?.getBoundingClientRect() as DOMRect;

test("a fixed textarea scrolls to show a long suggestion, and never resizes", async () => {
  render(
    <GhostField
      multiline
      rows={2}
      label="Note"
      defaultValue="Hello"
      suggestion={LONG}
      hint={false}
      className="min-h-0 w-40"
    />,
  );
  const area = field.element() as HTMLTextAreaElement;
  const height = area.offsetHeight;

  await userEvent.click(field);
  expect(area.offsetHeight).toBe(height);
  expect(area.scrollHeight).toBeGreaterThan(area.clientHeight);

  await userEvent.keyboard("{Escape}");
  expect(area.scrollHeight).toBe(area.clientHeight);
});

test("a textarea that grows makes room, and accepting moves nothing", async () => {
  render(
    <GhostField
      multiline
      label="Note"
      defaultValue="Hello"
      suggestion={LONG}
      hint={false}
      className="field-sizing-content min-h-0 w-40"
    />,
  );
  const area = field.element() as HTMLTextAreaElement;
  const before = area.offsetHeight;
  await userEvent.click(field);
  const grown = area.offsetHeight;
  expect(grown).toBeGreaterThan(before);
  expect(words().bottom).toBeLessThanOrEqual(
    area.getBoundingClientRect().bottom,
  );

  await userEvent.tab();

  await expect.element(field).toHaveValue(LONG);
  expect(area.style.paddingBottom).toBe("");
  expect(Math.abs(area.offsetHeight - grown)).toBeLessThanOrEqual(1);
});

test("a button below the field gets its click, even if the field shrinks", async () => {
  let clicks = 0;
  render(
    <>
      <GhostField
        multiline
        label="Note"
        defaultValue="Hello"
        suggestion={LONG}
        className="field-sizing-content min-h-0 w-40"
      />
      <button type="button" onClick={() => (clicks += 1)}>
        Send
      </button>
    </>,
  );
  const area = field.element() as HTMLTextAreaElement;
  await userEvent.click(field);
  const grown = area.offsetHeight;

  await userEvent.click(page.getByRole("button", { name: "Send" }));

  expect(clicks).toBe(1);
  expect(area.offsetHeight).toBeLessThan(grown);
});

test("the hint stays in view when the words run past the edge", async () => {
  render(
    <GhostField
      label="Note"
      defaultValue="Hello"
      suggestion={LONG}
      className="w-40"
    />,
  );
  await userEvent.click(field);

  const hint = document
    .querySelector("kbd")
    ?.getBoundingClientRect() as DOMRect;
  const edge = field.element().getBoundingClientRect().right;
  expect(hint.right).toBeLessThan(edge);
  expect(hint.right).toBeGreaterThan(edge - 16);
});

for (const multiline of [false, true]) {
  test(`English after Arabic keeps the space between them, with multiline ${multiline}`, async () => {
    render(
      <div dir="rtl">
        <GhostField
          label="Note"
          multiline={multiline as true}
          defaultValue="مرحبا"
          suggestion="مرحبا team"
        />
      </div>,
    );
    await userEvent.click(field);

    const copy = document.querySelector("[aria-hidden] .invisible");
    const english = document.querySelector("[aria-hidden] bdi");
    const gap =
      (copy?.getBoundingClientRect().left ?? 0) -
      (english?.getBoundingClientRect().right ?? 0);
    expect(gap).toBeGreaterThan(2);
  });
}

for (const className of ["", "field-sizing-content"]) {
  test(`empty space in a textarea doesn't cut off a long suggestion, with class "${className}"`, async () => {
    render(
      <GhostField
        label="Note"
        multiline
        rows={3}
        className={`w-40 ${className}`}
        defaultValue="Hello"
        suggestion={LONG}
      />,
    );
    const area = field.element() as HTMLTextAreaElement;
    const before = area.offsetHeight;
    await userEvent.click(field);

    if (className) expect(area.offsetHeight).toBeGreaterThan(before);
    else expect(area.scrollTop).toBeGreaterThan(0);
    // The layer and the field must end at the same place.
    const layer = ghost()?.closest("[aria-hidden]");
    expect(layer?.scrollTop).toBe(area.scrollTop);
  });
}
