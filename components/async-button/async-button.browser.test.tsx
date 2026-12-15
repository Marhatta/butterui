import { render } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoViolations } from "@/tests/a11y";
import { setMedia } from "@/tests/media";
import { AsyncButton } from "./async-button";

// Motion reads the "Reduce Motion" setting once and caches it, so a test turns
// it on here, the same way the fast tests do.
const motionSetting = vi.hoisted(() => ({ reduced: false }));
vi.mock("motion/react", async (original) => ({
  ...(await original<typeof import("motion/react")>()),
  useReducedMotion: () => motionSetting.reduced,
}));

const button = page.getByRole("button");
const transform = () => getComputedStyle(button.element()).transform;
// No transform, or one that moves nothing.
const STILL = /^none$|matrix\(1, 0, 0, 1, 0, 0\)/;

afterEach(() => setMedia({ reducedMotion: null, forcedColors: null }));

for (const theme of ["light", "dark"]) {
  test(`passes axe in ${theme} mode, in every status`, async () => {
    const { container } = render(
      <div className={`${theme} bg-butterui-background p-4`}>
        <AsyncButton status="idle">Save</AsyncButton>
        <AsyncButton status="pending">Save</AsyncButton>
        <AsyncButton status="success">Save</AsyncButton>
        <AsyncButton status="error">Save</AsyncButton>
      </div>,
    );

    await expectNoViolations(container);
  });
}

test("Tab shows a focus ring", async () => {
  render(<AsyncButton>Save</AsyncButton>);
  await userEvent.tab();

  await expect.element(button).toHaveFocus();
  await expect.element(button).toHaveStyle({ outlineStyle: "solid" });
});

test("the tap area reaches 44px, beyond the 36px button", () => {
  render(
    <div className="p-4">
      <AsyncButton>Save</AsyncButton>
    </div>,
  );
  const box = button.element().getBoundingClientRect();
  const x = box.x + box.width / 2;

  expect(document.elementFromPoint(x, box.top - 3)).toBe(button.element());
  expect(document.elementFromPoint(x, box.bottom + 3)).toBe(button.element());
});

test("Enter presses the button, and it springs back to its size", async () => {
  render(<AsyncButton onClick={() => {}}>Save</AsyncButton>);
  const width = button.element().getBoundingClientRect().width;
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");

  await expect
    .poll(() => button.element().getBoundingClientRect().width)
    .toBe(width);
});

test("an error shakes the button, then it stops", async () => {
  const { rerender } = render(<AsyncButton status="idle">Save</AsyncButton>);
  rerender(<AsyncButton status="error">Save</AsyncButton>);

  await expect.poll(transform).not.toBe("none");
  await expect.poll(transform).toMatch(STILL);
});

test("with Reduce Motion, the spinner fades instead of spinning", async () => {
  await setMedia({ reducedMotion: "reduce" });
  render(<AsyncButton status="pending">Save</AsyncButton>);

  const spinner = button.element().querySelector("svg");
  await expect
    .poll(() => spinner && getComputedStyle(spinner).animationName)
    .toBe("pulse");
});

test("with Reduce Motion, an error does not shake", async () => {
  motionSetting.reduced = true;
  const { rerender } = render(<AsyncButton status="idle">Save</AsyncButton>);
  rerender(<AsyncButton status="error">Save</AsyncButton>);

  // Look 10 times over half a second: the button never moves.
  for (let i = 0; i < 10; i++) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(transform()).toMatch(STILL);
  }
});

test("in high contrast mode the button has a border", async () => {
  await setMedia({ forcedColors: "active" });
  render(<AsyncButton>Save</AsyncButton>);

  await expect.element(button).toHaveStyle({ borderTopWidth: "1px" });
});

test("changing the --butterui-primary token changes the button", async () => {
  render(
    <div
      style={
        { "--butterui-primary": "rgb(29, 78, 216)" } as React.CSSProperties
      }
    >
      <AsyncButton>Save</AsyncButton>
    </div>,
  );

  await expect
    .element(button)
    .toHaveStyle({ backgroundColor: "rgb(29, 78, 216)" });
});
