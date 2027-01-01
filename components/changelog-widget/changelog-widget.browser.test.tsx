import { render } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoViolations, setMedia } from "@/tests/browser/helpers";
import { reducedMotion } from "@/tests/motion";
import {
  type ChangelogEntry,
  ChangelogWidget,
  type ChangelogWidgetProps,
} from "./changelog-widget";

const ENTRIES: ChangelogEntry[] = Array.from({ length: 12 }, (_, index) => ({
  id: `${index}`,
  title: `Update ${index}`,
  body: "Some more about it",
  date: "2026-12-28",
  href: `/updates/${index}`,
  tag: index % 2 ? "Fixed" : undefined,
}));

function App(props: Partial<ChangelogWidgetProps>) {
  const [lastSeenId, setLastSeenId] = useState("2");
  return (
    <ChangelogWidget
      entries={ENTRIES}
      lastSeenId={lastSeenId}
      onSeen={setLastSeenId}
      changelogHref="/updates"
      {...props}
    />
  );
}

const button = page.getByRole("button", { name: /^What's new/ });
const dialog = page.getByRole("dialog");
const panel = () =>
  document.querySelector("dialog > [tabindex]") as HTMLElement;

async function open() {
  await userEvent.click(button);
  // Waits until the panel stops moving.
  await expect
    .poll(() => panel() && getComputedStyle(panel()).transform)
    .toBe("none");
}

for (const theme of ["light", "dark"]) {
  for (const width of [1000, 390]) {
    test(`passes axe in ${theme} mode, ${width}px wide`, async () => {
      await page.viewport(width, 800);
      reducedMotion.on = true;
      const { container } = render(
        <div className={`${theme} bg-butterui-background p-4`}>
          <App />
        </div>,
      );
      await expectNoViolations(container);
      await open();
      await expectNoViolations(container);
    });
  }
}

for (const status of ["pending", "error"] as const) {
  test(`passes axe while ${status}, in light and dark`, async () => {
    await page.viewport(1000, 700);
    reducedMotion.on = true;
    for (const theme of ["light", "dark"]) {
      const { container, unmount } = render(
        <div className={`${theme} bg-butterui-background p-4`}>
          <App entries={[]} status={status} onRetry={() => {}} />
        </div>,
      );
      await open();
      await expectNoViolations(container);
      unmount();
    }
  });
}

test("big news opens it by itself, and Escape closes it for good", async () => {
  await page.viewport(1000, 700);
  render(
    <App
      entries={ENTRIES.map((one) => ({ ...one, autoOpen: one.id === "0" }))}
    />,
  );
  await expect.element(dialog, { timeout: 3000 }).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.element(dialog).not.toBeInTheDocument();
  await new Promise((done) => setTimeout(done, 1300));
  await expect.element(dialog).not.toBeInTheDocument();
});

test("the keyboard scrolls the list as soon as it opens", async () => {
  await page.viewport(1000, 500);
  const { container } = render(<App />);
  await open();
  await expectNoViolations(container);
  await userEvent.keyboard("{End}");
  const list = document.querySelector("dialog ol") as HTMLElement;
  expect(document.activeElement).toBe(list);
  await expect.poll(() => list.scrollTop).toBeGreaterThan(100);
});

// Only a real browser shows this, because closing a dialog sends an event.
test("closing it reports once", async () => {
  await page.viewport(1000, 700);
  const onSeen = vi.fn();
  const onOpenChange = vi.fn();
  render(<App onSeen={onSeen} onOpenChange={onOpenChange} />);
  await open();
  await userEvent.keyboard("{Escape}");
  await expect.element(dialog).not.toBeInTheDocument();
  expect(onSeen).toHaveBeenCalledTimes(1);
  expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
});

test("the panel is only as tall as its entries, and stays on the screen", async () => {
  await page.viewport(1000, 700);
  render(<App entries={ENTRIES.slice(0, 1)} />);
  await open();
  expect(panel().offsetHeight).toBeLessThan(300);

  await userEvent.keyboard("{Escape}");
  document.body.replaceChildren();
  render(<App />);
  await open();
  expect(panel().getBoundingClientRect().bottom).toBeLessThanOrEqual(700 - 16);
});

test("on a phone it's a sheet at the bottom, with a close button", async () => {
  await page.viewport(390, 800);
  render(<App />);
  await open();
  const box = panel().getBoundingClientRect();
  expect([box.left, box.right, box.bottom]).toEqual([0, 390, 800]);
  expect(box.top).toBeGreaterThan(100);

  await userEvent.click(page.getByRole("button", { name: "Close" }));
  await expect.element(dialog).not.toBeInTheDocument();
});

test("Escape closes it, focus goes back to the button, and the dot is gone", async () => {
  await page.viewport(1000, 700);
  render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  await open();
  await userEvent.keyboard("{Escape}");
  await expect.element(dialog).not.toBeInTheDocument();
  expect(document.activeElement).toBe(button.element());
  expect(button.element().textContent).toBe("What's new");
});

test("a press outside closes it", async () => {
  await page.viewport(1000, 700);
  render(<App />);
  await open();
  await userEvent.click(document.querySelector("dialog") as HTMLElement, {
    position: { x: 900, y: 650 },
  });
  await expect.element(dialog).not.toBeInTheDocument();
});

test("everything people press is at least 44px tall, with a focus ring", async () => {
  await page.viewport(390, 800);
  render(<App />);
  expect(button.element().getBoundingClientRect().height).toBeGreaterThan(43);
  await open();

  const link = page.getByRole("link").first().element();
  const box = link.getBoundingClientRect();
  // 9px above and below the text still hits the link.
  for (const y of [box.top - 9, box.bottom + 9])
    expect(document.elementFromPoint(box.left + 5, y)).toBe(link);

  await userEvent.keyboard("{Tab}{Tab}");
  const focused = document.activeElement as HTMLElement;
  expect(getComputedStyle(focused).outlineStyle).toBe("solid");
});

test("with reduced motion the panel only fades", async () => {
  await page.viewport(390, 800);
  reducedMotion.on = true;
  await setMedia({ reducedMotion: "reduce" });
  render(<App />);
  await userEvent.click(button);
  await expect.poll(panel).toBeTruthy();
  expect(getComputedStyle(panel()).transform).toBe("none");
  await setMedia({ reducedMotion: null });
});

test("opening and closing many times leaves nothing behind", async () => {
  await page.viewport(1000, 700);
  reducedMotion.on = true;
  const { unmount } = render(<App />);
  for (let round = 0; round < 10; round++) {
    await open();
    await userEvent.keyboard("{Escape}");
    await expect.element(dialog).not.toBeInTheDocument();
  }
  await open();
  unmount();
  expect(document.querySelector("dialog")).toBeNull();
  expect(document.documentElement.getAttribute("style")).toBeNull();
});
