import { render, screen } from "@testing-library/react";
import { beforeAll, expect, test, vi } from "vitest";
import HomePage from "@/app/(home)/page";

beforeAll(() => {
  // jsdom has no IntersectionObserver. The page uses it to start animations on
  // scroll, so give it one that never reports anything.
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

test("home page shows the tagline as its main heading", () => {
  render(<HomePage />);
  expect(
    screen.getByRole("heading", {
      level: 1,
      name: "Small parts, finely made.",
    }),
  ).toBeDefined();
});
