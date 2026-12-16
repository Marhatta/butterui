import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, expect, test, vi } from "vitest";
import { catalog } from "./catalog";
import { Gallery } from "./gallery";

beforeAll(() => {
  // jsdom has no IntersectionObserver. Tiles use it to draw their previews.
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

const many = Array.from({ length: 8 }, (_, index) => ({
  ...catalog[0],
  name: `Component ${index + 1}`,
})) as typeof catalog;

test("a short gallery has no search box and no group headings", () => {
  render(<Gallery />);
  expect(screen.queryByRole("searchbox")).toBeNull();
  expect(screen.queryByRole("heading", { name: "Buttons" })).toBeNull();
});

test("a long gallery is grouped by kind", () => {
  render(<Gallery entries={many} />);
  expect(screen.getByRole("heading", { name: "Buttons" })).toBeDefined();
});

test("search keeps only the components whose name matches", () => {
  render(<Gallery entries={many} />);
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "component 3" },
  });
  expect(screen.getAllByRole("link")).toHaveLength(1);
  expect(screen.getByRole("status").textContent).toBe("1 found");
});
