import { render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { expectNoViolations } from "@/tests/a11y";
import { AutosaveField, type AutosaveStatus } from "./autosave-field";

const STATUSES: AutosaveStatus[] = ["idle", "pending", "success", "error"];

afterEach(() =>
  commands.emulateMedia({
    reducedMotion: "no-preference",
    forcedColors: "none",
  }),
);

// The page color is set, so axe can check contrast in light and dark.
const fields = (dark: boolean) => (
  <div
    className={`${dark ? "dark " : ""}grid max-w-xs gap-4 bg-butterui-background p-6 text-butterui-foreground`}
  >
    {STATUSES.map((status) => (
      <AutosaveField
        key={status}
        label={status}
        status={status}
        onSave={() => {}}
      />
    ))}
  </div>
);

test.each(
  [320, 768, 1280].flatMap((width) => [
    [width, false],
    [width, true],
  ]),
)("at %ipx wide (dark: %s) it fits and passes axe", async (width, dark) => {
  await page.viewport(width, 800);
  const { container } = render(fields(dark));

  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(innerWidth);
  await expectNoViolations(container);
});

test("Tab shows a focus outline", async () => {
  render(<AutosaveField label="Name" onSave={() => {}} />);
  await userEvent.tab();

  const field = screen.getByLabelText("Name");
  expect(document.activeElement).toBe(field);
  expect(getComputedStyle(field).outlineStyle).not.toBe("none");
});

test("the field is at least 36px tall", () => {
  render(<AutosaveField label="Name" onSave={() => {}} />);

  expect(
    screen.getByLabelText("Name").getBoundingClientRect().height,
  ).toBeGreaterThanOrEqual(36);
});

test("in high contrast the field has a border", async () => {
  await commands.emulateMedia({ forcedColors: "active" });
  render(<AutosaveField label="Name" onSave={() => {}} />);

  expect(
    getComputedStyle(screen.getByLabelText("Name")).borderTopWidth,
  ).not.toBe("0px");
});
