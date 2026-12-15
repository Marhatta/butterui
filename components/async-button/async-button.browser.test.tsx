import { render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { expectNoViolations } from "@/tests/a11y";
import { AsyncButton, type AsyncButtonStatus } from "./async-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const STATUSES: AsyncButtonStatus[] = ["idle", "pending", "success", "error"];

// A button with a task behind it, the way an app would write it.
function SaveButton({ fails = false }: { fails?: boolean }) {
  const [status, setStatus] = useState<AsyncButtonStatus>("idle");
  async function save() {
    setStatus("pending");
    await wait(1000);
    setStatus(fails ? "error" : "success");
    if (fails) return;
    await wait(1500);
    setStatus("idle");
  }
  return (
    <AsyncButton status={status} onClick={save}>
      Save
    </AsyncButton>
  );
}

// The page color is set, so axe can check contrast in light and dark.
const onPage = (dark: boolean, children: React.ReactNode) => (
  <div
    className={`${dark ? "dark " : ""}flex flex-col items-start gap-4 bg-butterui-background p-6 text-butterui-foreground`}
  >
    {children}
  </div>
);

afterEach(() =>
  commands.emulateMedia({
    reducedMotion: "no-preference",
    forcedColors: "none",
  }),
);

test.each(
  [320, 768, 1280].flatMap((width) => [
    [width, false],
    [width, true],
  ]),
)(
  "at %ipx wide (dark: %s) it fits, has big tap areas and passes axe",
  async (width, dark) => {
    await page.viewport(width, 800);
    const { container } = render(
      onPage(
        dark,
        STATUSES.map((status) => (
          <AsyncButton key={status} status={status}>
            Save
          </AsyncButton>
        )),
      ),
    );

    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      innerWidth,
    );

    // 3px above and 2px below a 36px button must still count as the button.
    for (const button of screen.getAllByRole("button")) {
      const box = button.getBoundingClientRect();
      const x = box.x + box.width / 2;
      for (const y of [box.y - 3, box.bottom + 2])
        expect(document.elementFromPoint(x, y)).toBe(button);
    }

    await expectNoViolations(container);
  },
);

test("Tab shows a focus outline", async () => {
  render(<AsyncButton>Save</AsyncButton>);
  await userEvent.tab();

  const button = screen.getByRole("button");
  expect(document.activeElement).toBe(button);
  expect(getComputedStyle(button).outlineStyle).toBe("solid");
});

test("Enter keeps focus and the button springs back to its size", async () => {
  render(<SaveButton />);
  const button = screen.getByRole("button");
  const width = () => button.getBoundingClientRect().width;
  const before = width();

  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  expect(document.activeElement).toBe(button);

  await vi.waitFor(() => expect(button.dataset.status).toBe("idle"), {
    timeout: 4000,
  });
  await vi.waitFor(() => expect(Math.abs(width() - before)).toBeLessThan(0.1));
});

test("an error shakes left and right, then stops", async () => {
  render(<SaveButton fails />);
  const button = screen.getByRole("button");
  const start = button.getBoundingClientRect().x;
  const seen: number[] = [];

  button.click();
  const until = performance.now() + 2500;
  let end: number | undefined;
  while (performance.now() < (end ?? until)) {
    await new Promise(requestAnimationFrame);
    if (button.dataset.status !== "error") continue;
    end ??= performance.now() + 700;
    seen.push(button.getBoundingClientRect().x - start);
  }

  expect(Math.min(...seen)).toBeLessThan(-2);
  expect(Math.max(...seen)).toBeGreaterThan(2);
  expect(Math.abs(seen.at(-1) ?? 99)).toBeLessThan(0.5);
});

test("with Reduce Motion, the spinner fades and nothing shakes", async () => {
  await commands.emulateMedia({ reducedMotion: "reduce" });
  render(<AsyncButton status="pending">Save</AsyncButton>);
  const spinner = screen.getByRole("button").querySelector("svg");
  await vi.waitFor(() =>
    expect(getComputedStyle(spinner as Element).animationName).toBe("pulse"),
  );

  const { container } = render(<SaveButton fails />);
  const button = within(container).getByRole("button");
  const start = button.getBoundingClientRect().x;
  button.click();
  await wait(1700);
  expect(button.getBoundingClientRect().x).toBe(start);
});

test("in high contrast the button has a border", async () => {
  await commands.emulateMedia({ forcedColors: "active" });
  render(<AsyncButton>Save</AsyncButton>);

  expect(getComputedStyle(screen.getByRole("button")).borderTopWidth).toBe(
    "1px",
  );
});

test("changing the color token changes the button", async () => {
  render(<AsyncButton>Save</AsyncButton>);
  const style = document.createElement("style");
  style.textContent = ":root { --butterui-primary: rgb(29, 78, 216); }";
  document.head.append(style);

  await vi.waitFor(() =>
    expect(getComputedStyle(screen.getByRole("button")).backgroundColor).toBe(
      "rgb(29, 78, 216)",
    ),
  );
  style.remove();
});

test("logs no errors in the console", async () => {
  const error = vi.spyOn(console, "error");
  render(
    <div>
      {STATUSES.map((status) => (
        <AsyncButton key={status} status={status}>
          Save
        </AsyncButton>
      ))}
    </div>,
  );
  await wait(300);

  expect(error).not.toHaveBeenCalled();
});
