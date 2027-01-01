import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { spokenFocus } from "./spoken";

test("says the name and the kind, and skips what is hidden", () => {
  render(
    <div role="toolbar" aria-label="Apps">
      <button type="button">
        Mail <span aria-hidden="true">•</span> 3 unread
      </button>
    </div>,
  );
  expect(spokenFocus(screen.getByRole("button"))).toBe(
    "Mail 3 unread, button, in Apps, toolbar",
  );
});

test("says the label and the text of a field", () => {
  render(
    <label>
      Name
      <input defaultValue="Maya" />
    </label>,
  );
  expect(spokenFocus(screen.getByRole("textbox"))).toBe(
    "Name, Maya, edit text",
  );
});
