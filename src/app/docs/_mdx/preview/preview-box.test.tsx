import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test } from "vitest";
import { PreviewBox } from "./preview-box";

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      Pressed {count}
    </button>
  );
}

test("starting over puts the example back to how it was", async () => {
  render(
    <PreviewBox code="" hasThemeSwitch>
      <Counter />
    </PreviewBox>,
  );
  await userEvent.click(screen.getByText("Pressed 0"));
  expect(screen.queryByText("Pressed 1")).not.toBeNull();

  await userEvent.click(
    screen.getByRole("button", { name: "Start the preview over" }),
  );
  expect(screen.queryByText("Pressed 0")).not.toBeNull();
});

test("switching the colors changes the preview and keeps what people did", async () => {
  render(
    <PreviewBox code="" hasThemeSwitch>
      <Counter />
    </PreviewBox>,
  );
  await userEvent.click(screen.getByText("Pressed 0"));

  const themeSwitch = screen.getByRole("button", { name: /light and dark/ });
  await userEvent.click(themeSwitch);
  expect(screen.getByText("Pressed 1").closest(".dark")).not.toBeNull();

  await userEvent.click(themeSwitch);
  expect(screen.getByText("Pressed 1").closest(".light")).not.toBeNull();
});
