import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { expectNoViolations } from "@/tests/browser/helpers";
import { type ChangelogEntry, ChangelogFeed } from "./changelog-feed";
import { ChangelogWidget } from "./changelog-widget";

const ENTRIES: ChangelogEntry[] = Array.from({ length: 4 }, (_, index) => ({
  id: `update-${index}`,
  title: `Update ${index}`,
  date: "2026-12-28",
  tag: "Fixed",
  body: "Some more about it",
  details: <p>A long story</p>,
  href: `/updates/${index}`,
}));

for (const theme of ["light", "dark"]) {
  for (const width of [1000, 390]) {
    test(`passes axe in ${theme} mode, ${width}px wide`, async () => {
      await page.viewport(width, 800);
      const { container } = render(
        <main
          className={`${theme} bg-butterui-background p-4 text-butterui-foreground`}
        >
          <h1>Changelog</h1>
          <ChangelogFeed entries={ENTRIES} />
        </main>,
      );
      await expectNoViolations(container);
    });
  }
}

test("the cards have the same colors and corners as the panel", async () => {
  await page.viewport(1000, 800);
  const { container } = render(
    <>
      <ChangelogWidget entries={ENTRIES} defaultOpen />
      <ChangelogFeed entries={ENTRIES} />
    </>,
  );
  const look = (element: Element | null) => {
    const { backgroundColor, borderColor, borderRadius } = getComputedStyle(
      element as Element,
    );
    return { backgroundColor, borderColor, borderRadius };
  };

  await expect.poll(() => document.querySelector("dialog > div")).toBeTruthy();
  expect(look(container.querySelector("article"))).toEqual(
    look(document.querySelector("dialog > div")),
  );
});

test("the month stays in view beside its entries", async () => {
  await page.viewport(1000, 400);
  const { container } = render(<ChangelogFeed entries={ENTRIES} />);

  window.scrollTo(0, 300);
  const month = container.querySelector("h2") as HTMLElement;
  expect(month.getBoundingClientRect().top).toBeGreaterThan(0);
});
