import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import HomePage from "@/app/page";

test("home page shows the library name", () => {
  render(<HomePage />);
  expect(
    screen.getByRole("heading", { level: 1, name: "ButterUI" }),
  ).toBeDefined();
});
