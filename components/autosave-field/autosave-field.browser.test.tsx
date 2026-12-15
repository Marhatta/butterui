import { render } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoViolations } from "@/tests/a11y";
import { setMedia } from "@/tests/media";
import { AutosaveField } from "./autosave-field";

const field = page.getByLabelText("Name");

afterEach(() => setMedia({ forcedColors: null }));

for (const theme of ["light", "dark"]) {
  test(`passes axe in ${theme} mode, in every status`, async () => {
    const { container } = render(
      <div className={`${theme} bg-butterui-background p-4`}>
        <AutosaveField label="Idle" status="idle" />
        <AutosaveField label="Pending" status="pending" />
        <AutosaveField label="Success" status="success" />
        <AutosaveField label="Error" status="error" onSave={() => {}} />
      </div>,
    );

    await expectNoViolations(container);
  });
}

test("Tab shows a focus ring", async () => {
  render(<AutosaveField label="Name" />);
  await userEvent.tab();

  await expect.element(field).toHaveFocus();
  await expect.element(field).not.toHaveStyle({ outlineStyle: "none" });
});

test("in high contrast mode the field has a border", async () => {
  await setMedia({ forcedColors: "active" });
  render(<AutosaveField label="Name" />);

  await expect.element(field).not.toHaveStyle({ borderTopWidth: "0px" });
});
