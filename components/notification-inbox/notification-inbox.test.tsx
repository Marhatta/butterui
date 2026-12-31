import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import { expectServerMatch, fakeClock, passTime } from "@/tests/helpers";
import { reducedMotion } from "@/tests/motion";
import { groupByDay, shortTime } from "./notification-dates";
import {
  type InboxNotification,
  NotificationAction,
  NotificationBadge,
  NotificationInbox,
  type NotificationInboxProps,
} from "./notification-inbox";

beforeEach(() => {
  // jsdom has `<dialog>`, but can't open one.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  Element.prototype.scrollTo = () => {};
  // Panels close at once, so tests don't wait for them.
  reducedMotion.on = true;
});

const HOUR = 60 * 60 * 1000;
const LIST: InboxNotification[] = [
  { id: "a", title: "Maya commented", detail: "Nice", date: new Date() },
  { id: "b", title: "Build failed", date: new Date() },
  {
    id: "c",
    title: "Receipt",
    date: new Date(Date.now() - 72 * HOUR),
    read: true,
  },
];

type Props = Partial<NotificationInboxProps>;

/** An inbox with an app around it that saves each change. */
function App({ start = LIST, ...props }: Props & { start?: typeof LIST }) {
  const [list, setList] = useState(start);
  const [removed, setRemoved] = useState<string[]>([]);

  return (
    <NotificationInbox
      {...props}
      notifications={list.filter(({ id }) => !removed.includes(id))}
      onReadChange={(ids, read, details) => {
        props.onReadChange?.(ids, read, details);
        setList((all) =>
          all.map((one) => (ids.includes(one.id) ? { ...one, read } : one)),
        );
      }}
      onRemovedChange={(ids, isRemoved) => {
        props.onRemovedChange?.(ids, isRemoved);
        setRemoved((all) =>
          isRemoved ? [...all, ...ids] : all.filter((id) => !ids.includes(id)),
        );
      }}
    />
  );
}

const bell = () => screen.getByRole("button", { name: /^Notifications/ });
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const rows = () => screen.queryAllByRole("listitem");

async function openInbox(props: Parameters<typeof App>[0] = {}) {
  const user = userEvent.setup();
  render(<App {...props} />);
  await user.click(bell());
  return user;
}

test("the bell says how many are unread", () => {
  render(<App />);
  expect(bell().getAttribute("aria-label")).toBe("Notifications, 2 unread");
  expect(screen.getByRole("status").textContent).toContain(
    "2 unread notifications",
  );
});

test("a big count is shortened", () => {
  render(<App unreadCount={240} />);
  expect(bell().getAttribute("aria-label")).toBe("Notifications, 99+ unread");
});

test("the bell has no count when everything is read", () => {
  render(<App start={LIST.slice(2)} />);
  expect(bell().getAttribute("aria-label")).toBe("Notifications");
  expect(screen.queryByText("0")).toBeNull();
});

test("shows your own badge", () => {
  render(<App badge={<NotificationBadge>many</NotificationBadge>} />);
  expect(screen.getByText("many")).toBeTruthy();
});

test("opens a panel with the rows under Today and Earlier", async () => {
  await openInbox();

  expect(screen.getByRole("dialog", { name: "Notifications" })).toBeTruthy();
  const today = screen.getByRole("region", { name: "Today" });
  const earlier = screen.getByRole("region", { name: "Earlier" });
  expect(within(today).getAllByRole("listitem")).toHaveLength(2);
  expect(within(earlier).getAllByRole("listitem")).toHaveLength(1);
});

test("closes with the close button, and tells the app", async () => {
  const onOpenChange = vi.fn();
  const user = await openInbox({ onOpenChange });
  await user.click(button("Close"));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
});

test("the app can control whether it's open", async () => {
  const user = userEvent.setup();
  const onOpenChange = vi.fn();
  render(<App open={false} onOpenChange={onOpenChange} />);
  await user.click(bell());

  expect(onOpenChange).toHaveBeenCalledWith(true);
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("pressing a row marks it read and keeps the panel open", async () => {
  const onReadChange = vi.fn();
  const user = await openInbox({ onReadChange });
  await user.click(button("Maya commented"));

  expect(onReadChange).toHaveBeenCalledWith(["a"], true, { all: false });
  expect(screen.getByRole("dialog")).toBeTruthy();
});

test("a row with a link is a link, and closes the panel", async () => {
  const user = userEvent.setup();
  render(
    <App
      start={[{ id: "a", title: "Go", href: "#there", date: new Date() }]}
      onNotificationClick={(_, event) => event.preventDefault()}
    />,
  );
  await user.click(bell());
  const link = screen.getByRole("link", { name: "Go" });
  expect(link.getAttribute("href")).toBe("#there");

  await user.keyboard("{Control>}");
  await user.click(link);
  await user.keyboard("{/Control}");
  expect(screen.getByRole("dialog")).toBeTruthy();

  await user.click(link);
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("a row can be marked unread again", async () => {
  const onReadChange = vi.fn();
  const user = await openInbox({ onReadChange });
  await user.click(button("Mark as unread Receipt"));

  expect(onReadChange).toHaveBeenCalledWith(["c"], false, { all: false });
});

test("Mark all as read can be undone", async () => {
  const onReadChange = vi.fn();
  const user = await openInbox({ onReadChange });
  await user.click(button("Mark all as read"));
  expect(screen.getByText("2 marked as read")).toBeTruthy();
  expect(button("Mark all as read").getAttribute("aria-disabled")).toBe("true");

  await user.click(button("Undo"));
  expect(onReadChange.mock.calls).toEqual([
    [["a", "b"], true, { all: true }],
    // Only the rows it changed, so a server leaves the older ones alone.
    [["a", "b"], false, { all: false }],
  ]);
  expect(button("Unread 2")).toBeTruthy();
});

test("Unread shows only unread rows, and keeps one you just read", async () => {
  const user = await openInbox();
  await user.click(button("Unread 2"));
  expect(rows()).toHaveLength(2);

  await user.click(button("Maya commented"));
  expect(rows()).toHaveLength(2);

  await user.click(button("All"));
  await user.click(button("Unread 1"));
  expect(rows()).toHaveLength(1);
});

test("a row can be removed and brought back", async () => {
  const onRemovedChange = vi.fn();
  const user = await openInbox({ onRemovedChange });
  await user.click(button("Remove Maya commented"));
  await waitFor(() => expect(rows()).toHaveLength(2));
  expect(document.activeElement).toBe(button("Build failed"));

  await user.click(button("Undo"));
  expect(rows()).toHaveLength(3);
  expect(onRemovedChange.mock.calls).toEqual([
    [["a"], true],
    [["a"], false],
  ]);
});

test("without onRemovedChange, rows can't be removed", async () => {
  const user = userEvent.setup();
  render(<NotificationInbox notifications={LIST} onReadChange={() => {}} />);
  await user.click(bell());
  expect(screen.queryByRole("button", { name: /^Remove/ })).toBeNull();
});

test("a button in a row doesn't press the row", async () => {
  const onReadChange = vi.fn();
  const accept = vi.fn();
  const user = await openInbox({
    onReadChange,
    start: [
      {
        id: "a",
        title: "Invite",
        date: new Date(),
        actions: (
          <NotificationAction onClick={accept}>Accept</NotificationAction>
        ),
      },
    ],
  });
  await user.click(button("Accept"));

  expect(accept).toHaveBeenCalledOnce();
  expect(onReadChange).not.toHaveBeenCalled();
});

test("says when there is nothing", async () => {
  await openInbox({ start: [] });
  expect(screen.getByText("You're all caught up")).toBeTruthy();
});

test("shows that the list is loading", async () => {
  await openInbox({ start: [], status: "pending" });
  expect(screen.getByText("Loading notifications")).toBeTruthy();
  expect(screen.queryByText("You're all caught up")).toBeNull();
});

test("a failed load can be retried", async () => {
  const onRetry = vi.fn();
  const user = await openInbox({ start: [], status: "error", onRetry });
  expect(screen.getByRole("alert").textContent).toContain("Couldn't load");

  await user.click(button("Retry"));
  expect(onRetry).toHaveBeenCalledOnce();
});

test("a failed refresh keeps the rows", async () => {
  await openInbox({ status: "error" });
  expect(screen.getByRole("alert")).toBeTruthy();
  expect(rows()).toHaveLength(3);
});

test("loads older ones, once at a time", async () => {
  const onLoadMore = vi.fn();
  const user = userEvent.setup();
  const { rerender } = render(<App defaultOpen onLoadMore={onLoadMore} />);
  await user.click(button("Load older"));
  expect(onLoadMore).toHaveBeenCalledOnce();

  rerender(
    <App defaultOpen onLoadMore={onLoadMore} loadMoreStatus="pending" />,
  );
  await user.click(button("Loading…"));
  expect(onLoadMore).toHaveBeenCalledOnce();

  rerender(<App defaultOpen onLoadMore={onLoadMore} loadMoreStatus="error" />);
  await user.click(button(/Try again/));
  expect(onLoadMore).toHaveBeenCalledTimes(2);
});

test("other props and the ref go to the bell", () => {
  const ref = vi.fn();
  render(
    <NotificationInbox
      ref={ref}
      notifications={[]}
      onReadChange={() => {}}
      className="mine"
      data-testid="bell"
    />,
  );
  expect(screen.getByTestId("bell").classList.contains("mine")).toBe(true);
  expect(ref).toHaveBeenCalledWith(bell());
});

test("the server and the browser agree, even when it starts open", async () => {
  await expectServerMatch(<App defaultOpen />, () => {});
});

test("times are short", () => {
  const now = new Date(2026, 5, 15, 12);
  const ago = (hours: number) =>
    shortTime(new Date(now.getTime() - hours * HOUR), now);

  expect(ago(-1)).toBe("Now");
  expect(ago(0.5)).toBe("30m");
  expect(ago(3)).toBe("3h");
  expect(ago(13)).toBe("Yesterday");
  expect(ago(24 * 5)).toMatch(/10/);
  expect(ago(24 * 400)).toMatch(/2025/);
});

test("a day starts at midnight, not 24 hours ago", () => {
  const now = new Date(2026, 5, 15, 1);
  const lateLastNight = {
    id: "a",
    title: "A",
    date: new Date(2026, 5, 14, 23),
  };
  expect(groupByDay([lateLastNight], now)[0]?.title).toBe("Earlier");
});

test("times stay true while the panel is open", async () => {
  vi.useFakeTimers();
  render(<App defaultOpen />);
  expect(screen.getAllByText("Now")).toHaveLength(2);

  act(() => vi.advanceTimersByTime(90_000));
  expect(screen.getAllByText("1m").length).toBeGreaterThan(0);
});

// Like an iPhone, jsdom matches `:focus-visible` after a tap.
test("Undo goes away after a tap", async () => {
  const user = fakeClock();
  render(<App defaultOpen />);
  await user.pointer({
    keys: "[TouchA]",
    target: button("Remove Maya commented"),
  });
  expect(document.activeElement?.matches(":focus-visible")).toBe(true);
  passTime(5000);
  expect(screen.queryByText("Notification removed")).toBeTruthy();

  passTime(1500);
  vi.useRealTimers();
  await waitFor(() =>
    expect(screen.queryByText("Notification removed")).toBeNull(),
  );
});

test("a broken date doesn't take the panel down", async () => {
  await openInbox({
    start: [{ id: "a", title: "No date", date: "soon" }, ...LIST],
  });

  expect(rows()).toHaveLength(4);
  expect(button("No date")).toBeTruthy();
  expect(screen.queryByText(/invalid/i)).toBeNull();
});

test("rows removed one after the other come back together", async () => {
  const onRemovedChange = vi.fn();
  const user = await openInbox({ onRemovedChange });
  await user.click(button("Remove Maya commented"));
  await user.click(button("Remove Build failed"));
  // Marking another row in between keeps Undo.
  await user.click(button("Mark as unread Receipt"));
  expect(screen.getByText("2 notifications removed")).toBeTruthy();

  await user.click(button("Undo"));
  expect(onRemovedChange).toHaveBeenLastCalledWith(["a", "b"], false);
  expect(rows()).toHaveLength(3);
});

test("a link in the footer closes the panel, and a button doesn't", async () => {
  const user = await openInbox({
    footer: (
      <>
        <button type="button">Quiet</button>
        <a href="#all">See all</a>
      </>
    ),
  });
  await user.click(button("Quiet"));
  expect(screen.getByRole("dialog")).toBeTruthy();

  await user.click(screen.getByRole("link", { name: "See all" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

for (const href of [
  "javascript:alert(1)",
  " JavaScript:alert(1)",
  "java\nscript:alert(1)",
  "data:text/html,<script>alert(1)</script>",
  "vbscript:alert(1)",
]) {
  test(`${JSON.stringify(href)} from a server never becomes a link`, async () => {
    const onNotificationClick = vi.fn();
    const first = { id: "a", title: "Win a prize", date: new Date(), href };
    const user = await openInbox({ start: [first], onNotificationClick });

    expect(screen.queryByRole("link")).toBeNull();
    await user.click(button("Win a prize"));
    // Apps pass this one to their router.
    expect(onNotificationClick.mock.calls[0]?.[0].href).toBeUndefined();
  });
}

test("web, mail and app links stay links", async () => {
  const links = [
    "/a",
    "?tab=b",
    "#c",
    "https://a.co",
    "mailto:a@b.co",
    "app:d",
  ];
  await openInbox({
    start: links.map((href) => ({
      id: href,
      title: href,
      date: new Date(),
      href,
    })),
  });

  for (const href of links)
    expect(screen.getByRole("link", { name: href }).getAttribute("href")).toBe(
      href,
    );
});

test("broken data from a server leaves the app on the page", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  await openInbox({
    start: [
      { id: "a", title: "<img src=x onerror=alert(1)>", date: "not a date" },
      { id: "a", title: "Same id", date: "" },
      { id: "", title: "", date: Number.POSITIVE_INFINITY },
    ],
  });

  expect(screen.getByText("Same id")).toBeTruthy();
  expect(document.querySelector("img")).toBeNull();
});

test("an open panel that isn't on the page yet doesn't fail", () => {
  // Browsers throw here, as for an app that draws before it's put on the page.
  HTMLDialogElement.prototype.showModal = function () {
    if (!this.isConnected) throw new Error("Not on the page");
    this.open = true;
  };
  const container = document.createElement("div");

  render(<App defaultOpen />, { container });

  expect(container.querySelector("dialog")).toBeTruthy();
});

test("your ref is only called when the bell comes and goes", () => {
  const ref = vi.fn();
  const inbox = (status: "pending" | "success") => (
    <NotificationInbox
      ref={ref}
      notifications={LIST}
      onReadChange={() => {}}
      status={status}
    />
  );
  const { rerender } = render(inbox("pending"));
  rerender(inbox("success"));

  expect(ref).toHaveBeenCalledTimes(1);
});
