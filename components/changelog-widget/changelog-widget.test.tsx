import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import { expectServerMatch, fakeClock, passTime } from "@/tests/helpers";
import { reducedMotion } from "@/tests/motion";
import { formatEntryDate, formatMonth } from "./changelog-dates";
import {
  ChangelogDot,
  type ChangelogEntry,
  ChangelogTag,
  ChangelogWidget,
  type ChangelogWidgetProps,
} from "./changelog-widget";

beforeEach(() => {
  // jsdom has `<dialog>`, but can't open one.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  // Panels close at once, so tests don't wait for them.
  reducedMotion.on = true;
});

const ENTRIES: ChangelogEntry[] = [
  { id: "c", title: "Dark mode", date: "2026-12-28", href: "/dark-mode" },
  { id: "b", title: "Calendar", date: "2026-12-19", body: "By day." },
  { id: "a", title: "Search", date: "2026-12-05" },
];

/** An app that remembers what people saw. */
function App({
  start,
  onSeen,
  ...props
}: Partial<ChangelogWidgetProps> & { start?: string }) {
  const [lastSeenId, setLastSeenId] = useState(start);
  return (
    <ChangelogWidget
      entries={ENTRIES}
      lastSeenId={lastSeenId}
      onSeen={(id) => {
        onSeen?.(id);
        setLastSeenId(id);
      }}
      {...props}
    />
  );
}

const button = () => screen.getByRole("button", { name: /^What's new/ });
const row = (title: string) =>
  within(
    screen
      .getAllByRole("listitem")
      .find((item) => within(item).queryByText(title)) as HTMLElement,
  );

async function openPanel(props: Parameters<typeof App>[0] = {}) {
  const user = userEvent.setup();
  const view = render(<App {...props} />);
  await user.click(button());
  return { user, ...view };
}

test("the button says how many entries are new", () => {
  render(<App start="a" />);
  expect(button().textContent).toBe("What's new, 2 new");
});

test("there's no dot when people have seen the newest one", () => {
  render(<App start="c" dot={<ChangelogDot data-testid="dot" />} />);
  expect(button().textContent).toBe("What's new");
  expect(screen.queryByTestId("dot")).toBeNull();
});

test("everything is new for someone who has seen nothing, or an entry that's gone", () => {
  const { rerender } = render(<ChangelogWidget entries={ENTRIES} />);
  expect(button().textContent).toContain("3 new");
  rerender(<ChangelogWidget entries={ENTRIES} lastSeenId="deleted" />);
  expect(button().textContent).toContain("3 new");
});

test("only the new entries are marked", async () => {
  await openPanel({ start: "b" });
  expect(row("Dark mode").queryByText("New")).not.toBeNull();
  expect(row("Calendar").queryByText("New")).toBeNull();
});

test("the button can have another icon, or none", () => {
  const { container, rerender } = render(
    <App icon={<svg data-testid="gift" />} />,
  );
  expect(screen.getByTestId("gift")).toBeDefined();
  expect(container.querySelector(".lucide-sparkles")).toBeNull();

  rerender(<App icon={null} />);
  expect(container.querySelector("button svg")).toBeNull();
  expect(
    screen.getByRole("button", { name: "What's new, 3 new" }),
  ).toBeDefined();
});

test("closing the panel reports the newest entry once, and the dot goes", async () => {
  const onSeen = vi.fn();
  const { user } = await openPanel({ start: "a", onSeen });
  expect(onSeen).not.toHaveBeenCalled();

  await user.click(button());
  expect(onSeen.mock.calls).toEqual([["c"]]);
  expect(button().textContent).toBe("What's new");

  await user.click(button());
  await user.click(button());
  expect(onSeen).toHaveBeenCalledTimes(1);
});

test("an entry that arrives while the panel is open is marked too", async () => {
  const user = userEvent.setup();
  const { rerender } = render(
    <ChangelogWidget entries={ENTRIES} lastSeenId="c" />,
  );
  await user.click(button());
  rerender(
    <ChangelogWidget
      entries={[
        { id: "d", title: "Templates", date: "2027-01-01" },
        ...ENTRIES,
      ]}
      lastSeenId="c"
    />,
  );
  expect(row("Templates").queryByText("New")).not.toBeNull();
  expect(row("Dark mode").queryByText("New")).toBeNull();
});

test("a link closes the panel, and the app's router can take over", async () => {
  const onLinkClick = vi.fn((_href, event) => event.preventDefault());
  const { user } = await openPanel({ onLinkClick, changelogHref: "/all" });
  await user.click(
    screen.getByRole("link", { name: "Read more about Dark mode" }),
  );
  expect(onLinkClick.mock.calls[0]?.[0]).toBe("/dark-mode");
  expect(button().getAttribute("aria-expanded")).toBe("false");
});

test("the panel stays when a link opens in a new tab", async () => {
  const { user } = await openPanel({
    changelogHref: "/all",
    onLinkClick: (_href, event) => event.preventDefault(),
  });
  await user.keyboard("{Meta>}");
  await user.click(screen.getByRole("link", { name: /full changelog/ }));
  await user.keyboard("{/Meta}");
  expect(button().getAttribute("aria-expanded")).toBe("true");
});

test("links that run code are left out", async () => {
  await openPanel({
    entries: [{ id: "x", title: "X", date: 0, href: "javascript:alert(1)" }],
    changelogHref: "javascript:alert(1)",
  });
  expect(screen.queryByRole("link")).toBeNull();
});

test("HTML in the text stays text", async () => {
  const html = "<img src=x onerror=alert(1)>";
  await openPanel({ entries: [{ id: "x", title: html, body: html, date: 0 }] });
  expect(screen.getAllByText(html)).toHaveLength(2);
  expect(document.querySelector("li img")).toBeNull();
});

test("a picture has its text", async () => {
  await openPanel({
    entries: [
      { id: "x", title: "X", date: 0, image: { src: "/x.png", alt: "A map" } },
    ],
  });
  expect(screen.getByRole("img", { name: "A map" })).toBeTruthy();
});

test("the browser can choose between sizes of a picture", async () => {
  const image = { src: "/b.png", srcSet: "/s.png 400w", alt: "A map" };
  await openPanel({ entries: [{ id: "x", title: "X", date: 0, image }] });
  const picture = screen.getByRole("img", { name: "A map" });
  expect(picture.getAttribute("srcset")).toBe("/s.png 400w");
  expect(picture.getAttribute("sizes")).toContain("24rem");
});

test("an empty list says so, and reports nothing", async () => {
  const onSeen = vi.fn();
  const { user } = await openPanel({ entries: [], onSeen });
  expect(screen.getByText(/Nothing new yet/)).toBeTruthy();
  await user.click(button());
  expect(onSeen).not.toHaveBeenCalled();
});

test("a bad date is left out, and doesn't break the page", async () => {
  await openPanel({ entries: [{ id: "x", title: "X", date: "soon" }] });
  expect(screen.getByText("X")).toBeTruthy();
  expect(document.querySelector("time")).toBeNull();
});

test("an entry has the same day and month everywhere", () => {
  vi.stubEnv("TZ", "America/New_York");
  const day = formatEntryDate("2026-12-28");
  expect(day.text).toContain("28");
  expect(day.dateTime).toBe("2026-12-28");

  // It's still December in New York.
  const newYear = "2027-01-01T02:00:00Z";
  expect(formatEntryDate(newYear).text).toContain("2027");
  expect(formatEntryDate(newYear).dateTime).toBe("2027-01-01");
  expect(formatMonth(newYear)).toContain("2027");
  vi.unstubAllEnvs();
});

test("the app can control the panel", async () => {
  const onOpenChange = vi.fn();
  const user = userEvent.setup();
  render(<App open={false} onOpenChange={onOpenChange} />);
  await user.click(button());
  expect(onOpenChange).toHaveBeenCalledWith(true);
  expect(screen.queryByRole("list")).toBeNull();
});

test("button props, ref and other words go to the button", async () => {
  const ref = createRef<HTMLButtonElement>();
  const user = userEvent.setup();
  render(
    <ChangelogWidget
      ref={ref}
      entries={ENTRIES}
      className="mt-4"
      onClick={(event) => event.preventDefault()}
    >
      Updates
    </ChangelogWidget>,
  );
  expect(ref.current?.className).toContain("mt-4");
  expect(ref.current?.textContent).toBe("Updates, 3 new");
  // Stopping the click keeps the panel closed.
  await user.click(ref.current as HTMLButtonElement);
  expect(screen.queryByRole("list")).toBeNull();
});

test("the server and the browser draw the same button", async () => {
  await expectServerMatch(<App start="a" />, () => {});
});

test("loading, then a failure with Retry, then the entries", async () => {
  const onRetry = vi.fn();
  const user = userEvent.setup();
  const view = (props: Partial<ChangelogWidgetProps>) => (
    <ChangelogWidget entries={[]} onRetry={onRetry} {...props} />
  );
  const { rerender } = render(view({ status: "pending" }));
  await user.click(button());
  expect(screen.getByRole("status").textContent).toBe("Loading updates");
  expect(screen.queryByText(/Nothing new/)).toBeNull();

  rerender(view({ status: "error" }));
  expect(screen.getByRole("alert").textContent).toContain("Couldn't load");
  await user.click(screen.getByRole("button", { name: "Retry" }));
  expect(onRetry).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(
    true,
  );

  // The app learns what they saw together with the entries.
  rerender(view({ entries: ENTRIES, lastSeenId: "b" }));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(row("Dark mode").queryByText("New")).not.toBeNull();
  expect(row("Calendar").queryByText("New")).toBeNull();
});

test("entries that are already there stay when loading fails", async () => {
  await openPanel({ status: "error" });
  expect(screen.getByRole("alert")).toBeTruthy();
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
});

test("an entry shows its tag, as text or with its own look", async () => {
  await openPanel({
    entries: [
      { id: "x", title: "X", date: 0, tag: "Fixed" },
      {
        id: "y",
        title: "Y",
        date: 0,
        tag: <ChangelogTag className="bg-blue-600">Feature</ChangelogTag>,
      },
    ],
  });
  expect(row("X").getByText("Fixed").className).toContain("rounded-full");
  expect(row("Y").getByText("Feature").className).toContain("bg-blue-600");
});

const BIG_NEWS = ENTRIES.map((entry) => ({
  ...entry,
  autoOpen: entry.id === "c",
}));
const isOpen = () => button().getAttribute("aria-expanded") === "true";

/** jsdom has no layout, so it calls every button hidden. */
function showButtons() {
  vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([
    new DOMRect(),
  ] as unknown as DOMRectList);
}

test("big news opens the panel by itself, once", async () => {
  showButtons();
  const user = fakeClock();
  render(<ChangelogWidget entries={BIG_NEWS} lastSeenId="b" />);
  passTime(900);
  expect(isOpen()).toBe(false);
  passTime(200);
  expect(isOpen()).toBe(true);

  // Also when the app forgets to save what they saw.
  await user.click(button());
  passTime(5000);
  expect(isOpen()).toBe(false);
});

test("big news waits until the entries have loaded", () => {
  showButtons();
  fakeClock();
  const { rerender } = render(
    <ChangelogWidget entries={BIG_NEWS} status="pending" />,
  );
  passTime(5000);
  expect(isOpen()).toBe(false);
  rerender(<ChangelogWidget entries={BIG_NEWS} status="success" />);
  passTime(1100);
  expect(isOpen()).toBe(true);
});

test("it stays closed for news people have seen, or that isn't big", () => {
  showButtons();
  fakeClock();
  const { rerender } = render(
    <ChangelogWidget entries={BIG_NEWS} lastSeenId="c" />,
  );
  passTime(5000);
  expect(isOpen()).toBe(false);
  rerender(<ChangelogWidget entries={ENTRIES} lastSeenId="a" />);
  passTime(5000);
  expect(isOpen()).toBe(false);
});

test("it doesn't open by itself after people opened it themselves", async () => {
  showButtons();
  const user = fakeClock();
  render(<ChangelogWidget entries={BIG_NEWS} lastSeenId="b" />);
  await user.click(button());
  await user.click(button());
  passTime(5000);
  expect(isOpen()).toBe(false);
});

test("it never interrupts typing, and the dot still shows", () => {
  showButtons();
  fakeClock();
  render(
    <>
      <input aria-label="Search" />
      <ChangelogWidget entries={BIG_NEWS} lastSeenId="b" />
    </>,
  );
  screen.getByLabelText("Search").focus();
  passTime(5000);
  expect(isOpen()).toBe(false);
  expect(button().textContent).toContain("1 new");
});

test("a hidden button, or another open dialog, keeps it closed", () => {
  fakeClock();
  const hidden = render(<ChangelogWidget entries={BIG_NEWS} lastSeenId="b" />);
  passTime(5000);
  expect(isOpen()).toBe(false);
  hidden.unmount();

  showButtons();
  render(
    <>
      <dialog open>Something else</dialog>
      <ChangelogWidget entries={BIG_NEWS} lastSeenId="b" />
    </>,
  );
  passTime(5000);
  expect(isOpen()).toBe(false);
});

test("leaving the page before it opens does nothing", () => {
  showButtons();
  fakeClock();
  const onOpenChange = vi.fn();
  const { unmount } = render(
    <ChangelogWidget
      entries={BIG_NEWS}
      lastSeenId="b"
      onOpenChange={onOpenChange}
    />,
  );
  unmount();
  passTime(5000);
  expect(onOpenChange).not.toHaveBeenCalled();
});
