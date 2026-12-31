import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, beforeEach, expect, test, vi } from "vitest";
import { catalog } from "../catalog";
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

beforeEach(() => window.history.replaceState(null, "", "/components"));

const names = () =>
  screen
    .getAllByRole("heading", { level: 2 })
    // The first span in the link is the name. The next is the category tag.
    .map((heading) => heading.querySelector("a > span")?.textContent);

test("shows every component, with a count on each filter", () => {
  render(<Gallery />);
  expect(screen.getAllByRole("link")).toHaveLength(catalog.length);
  expect(
    screen.getByRole("button", { name: `All ${catalog.length}` }),
  ).toBeDefined();
  expect(screen.getByRole("button", { name: "Buttons 1" })).toBeDefined();
});

test("a filter keeps one kind and says it is pressed", () => {
  render(<Gallery />);
  const buttons = screen.getByRole("button", { name: "Buttons 1" });
  fireEvent.click(buttons);
  expect(buttons.getAttribute("aria-pressed")).toBe("true");
  expect(names()).toEqual(["Async button"]);
  expect(screen.getByRole("status").textContent).toBe("1 found");
});

test("search keeps only the components whose name matches", () => {
  render(<Gallery />);
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "dock" },
  });
  expect(names()).toEqual(["Dock"]);
  expect(screen.getByRole("status").textContent).toBe("1 found");
});

test("search with no match says so", () => {
  render(<Gallery />);
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "zzz" },
  });
  expect(screen.getByText("No component matches that.")).toBeDefined();
  expect(screen.getByRole("status").textContent).toBe("0 found");
});

test("pressing / moves focus to the search box", () => {
  render(<Gallery />);
  fireEvent.keyDown(document.body, { key: "/" });
  expect(document.activeElement).toBe(screen.getByRole("searchbox"));
});

test("only the name is a link, and the preview is not hidden or inert", () => {
  render(<Gallery />);
  const stage = screen.getByRole("group", {
    name: "Async button live preview",
  });
  expect(stage.hasAttribute("inert")).toBe(false);
  expect(stage.getAttribute("aria-hidden")).toBeNull();
  expect(screen.getByRole("link", { name: "Async button" })).toBeDefined();
});

test("search also finds a component by what it does", () => {
  render(<Gallery />);
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "upload" },
  });
  expect(names()).toEqual(["Task tray"]);
});

test("the clear button and Escape empty the search", () => {
  render(<Gallery />);
  const box = screen.getByRole("searchbox") as HTMLInputElement;
  fireEvent.change(box, { target: { value: "dock" } });
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(box.value).toBe("");
  expect(names()).toHaveLength(catalog.length);

  fireEvent.change(box, { target: { value: "dock" } });
  fireEvent.keyDown(box, { key: "Escape" });
  expect(box.value).toBe("");
});

test("an empty result offers a way back", () => {
  render(<Gallery />);
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "zzz" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Show all components" }));
  expect(names()).toHaveLength(catalog.length);
});

test("a link can open it with a filter on", () => {
  window.location.hash = "#navigation";
  render(<Gallery />);
  expect(names()).toEqual(["Dock", "Product tour"]);
  expect(window.location.hash).toBe("#navigation");
});

test("the address follows the filter, and the filter follows the address", () => {
  render(<Gallery />);
  fireEvent.click(screen.getByRole("button", { name: "Buttons 1" }));
  expect(window.location.hash).toBe("#buttons");

  // What the browser does when people go back to the plain address.
  window.history.replaceState(null, "", "/components");
  fireEvent(window, new HashChangeEvent("hashchange"));
  expect(names()).toHaveLength(catalog.length);
});
