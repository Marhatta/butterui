import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { expect, test, vi } from "vitest";
import { expectServerMatch } from "@/tests/helpers";
import { type ChangelogEntry, ChangelogFeed } from "./changelog-feed";

const ENTRIES: ChangelogEntry[] = [
  {
    id: "dark mode",
    title: "Dark mode",
    date: "2026-12-28",
    tag: "Feature",
    body: "Easier at night.",
    details: <p>Choose it in Settings.</p>,
    image: { src: "/dark.png", alt: "The app in dark colors." },
    href: "/docs/dark-mode",
  },
  {
    id: "search",
    title: "Search",
    date: "not a date",
    href: "/changelog#search",
  },
];

test("shows each entry with its date, tag, picture and details", () => {
  render(<ChangelogFeed entries={ENTRIES} />);

  const [first] = screen.getAllByRole("listitem");
  const entry = within(first as HTMLElement);
  entry.getByRole("heading", { level: 3, name: "Dark mode" });
  entry.getByText("Feature");
  entry.getByText("Easier at night.");
  entry.getByText("Choose it in Settings.");
  entry.getByRole("img", { name: "The app in dark colors." });
  expect(first?.querySelector("time")?.dateTime).toBe("2026-12-28");
});

test("a title links to its own entry", () => {
  render(<ChangelogFeed entries={ENTRIES} />);

  const link = screen.getByRole("link", { name: "Dark mode" });
  expect(link.getAttribute("href")).toBe("#dark%20mode");
  expect(link.closest("li")?.id).toBe("dark mode");
});

test("a Read more that leads to the entry itself is left out", () => {
  render(<ChangelogFeed entries={ENTRIES} changelogHref="/changelog" />);

  screen.getByRole("link", { name: "Read more about Dark mode" });
  expect(
    screen.queryByRole("link", { name: "Read more about Search" }),
  ).toBeNull();
});

test("a Read more to another page stays, even if it ends the same", () => {
  const href = "https://example.com/themes#search";
  render(
    <ChangelogFeed
      changelogHref="/changelog"
      entries={[{ id: "search", title: "Search", date: "2026-12-28", href }]}
    />,
  );

  const link = screen.getByRole("link", { name: "Read more about Search" });
  expect(link.getAttribute("href")).toBe(href);
});

test("a link that would run code is left out", () => {
  render(
    <ChangelogFeed
      entries={[
        { id: "a", title: "Bad", date: "2026-12-28", href: "javascript:x()" },
      ]}
    />,
  );

  expect(screen.queryByRole("link", { name: /Read more/ })).toBeNull();
});

test("your router can take over Read more, but not the titles", async () => {
  const onLinkClick = vi.fn((_href: string, event) => event.preventDefault());
  render(<ChangelogFeed entries={ENTRIES} onLinkClick={onLinkClick} />);

  await userEvent.click(screen.getByRole("link", { name: "Dark mode" }));
  expect(onLinkClick).not.toHaveBeenCalled();

  await userEvent.click(
    screen.getByRole("link", { name: "Read more about Dark mode" }),
  );
  expect(onLinkClick).toHaveBeenCalledWith(
    "/docs/dark-mode",
    expect.anything(),
  );
});

test("the headings can be one level deeper", () => {
  render(<ChangelogFeed entries={ENTRIES} headingLevel={3} />);

  screen.getByRole("heading", { level: 3, name: "December 2026" });
  expect(screen.getAllByRole("heading", { level: 4 })).toHaveLength(2);
});

test("groups the entries by month", () => {
  const entries = ["2026-12-01", "2026-11-30", "2026-11-02"].map((date) => ({
    id: date,
    title: date,
    date,
  }));
  render(<ChangelogFeed entries={entries} />);

  const months = screen.getAllByRole("heading", { level: 2 });
  expect(months.map((month) => month.textContent)).toEqual([
    "December 2026",
    "November 2026",
  ]);
  const [, november] = screen.getAllByRole("list");
  expect(within(november as HTMLElement).getAllByRole("listitem")).toHaveLength(
    2,
  );
});

test("an entry with a date that can't be read stays in its place", () => {
  render(<ChangelogFeed entries={ENTRIES} />);

  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});

test("says so when there are no entries", () => {
  render(<ChangelogFeed entries={[]} />);

  screen.getByText(/Nothing new yet/);
});

test("other props and the ref go to the box around it", () => {
  const ref = createRef<HTMLDivElement>();
  render(
    <ChangelogFeed
      ref={ref}
      entries={ENTRIES}
      data-testid="feed"
      className="mt-8"
    />,
  );

  expect(ref.current).toBe(screen.getByTestId("feed"));
  expect(ref.current?.className).toContain("mt-8");
});

test("the server and the browser can write dates in different languages", async () => {
  const format = vi.spyOn(
    Intl.DateTimeFormat.prototype as { format: unknown },
    "format",
    "get",
  );
  format.mockReturnValue(() => "Dec 28, 2026");

  await expectServerMatch(<ChangelogFeed entries={ENTRIES} />, () =>
    format.mockReturnValue(() => "28. Dez. 2026"),
  );
  format.mockRestore();
});
