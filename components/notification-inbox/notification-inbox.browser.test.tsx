import { act, render } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoViolations, setMedia } from "@/tests/browser/helpers";
import { reducedMotion } from "@/tests/motion";
import {
  type InboxNotification,
  NotificationAction,
  NotificationInbox,
  type NotificationInboxProps,
} from "./notification-inbox";

const START: InboxNotification[] = Array.from({ length: 20 }, (_, index) => ({
  id: `${index}`,
  title: `Row ${index}`,
  detail: "Some more about it",
  date: new Date(Date.now() - index * 9 * 60 * 60 * 1000),
  read: index > 2,
  actions:
    index === 0 ? (
      <NotificationAction primary>Accept</NotificationAction>
    ) : undefined,
}));

let add: () => void;
let dropActions: () => void;

function App(props: Partial<NotificationInboxProps>) {
  const [list, setList] = useState(START);
  add = () =>
    setList((all) => [
      { id: `new-${all.length}`, title: "Just in", date: new Date() },
      ...all,
    ]);
  dropActions = () =>
    setList((all) => all.map((one) => ({ ...one, actions: undefined })));

  return (
    <NotificationInbox
      notifications={list}
      onReadChange={(ids, read) =>
        setList((all) =>
          all.map((one) => (ids.includes(one.id) ? { ...one, read } : one)),
        )
      }
      onRemovedChange={(ids) =>
        setList((all) => all.filter(({ id }) => !ids.includes(id)))
      }
      {...props}
    />
  );
}

const bell = page.getByRole("button", { name: /^Notifications/ });
const dialog = page.getByRole("dialog");
const row = (name: string) =>
  page.getByRole("listitem").filter({ hasText: name });
const top = (name: string) => row(name).element().getBoundingClientRect().top;
const scroller = () =>
  document.querySelector("dialog .overflow-y-auto") as HTMLElement;

/** Waits until the panel stops moving. */
async function settled() {
  await expect
    .poll(() => {
      const panel = document.querySelector("dialog > [tabindex]");
      return panel ? getComputedStyle(panel).transform : "";
    })
    .toBe("none");
}

async function open() {
  await userEvent.click(bell);
  await settled();
}

for (const theme of ["light", "dark"]) {
  for (const width of [1000, 390]) {
    test(`passes axe in ${theme} mode, ${width}px wide`, async () => {
      await page.viewport(width, 800);
      reducedMotion.on = true;
      const { container } = render(
        <div className={`${theme} bg-butterui-background p-4`}>
          <App onLoadMore={() => {}} />
        </div>,
      );
      await open();
      await expectNoViolations(container);
    });
  }
}

test("the panel opens next to the bell and stays on the screen", async () => {
  await page.viewport(1000, 700);
  render(
    <div style={{ display: "flex", justifyContent: "flex-end" }}>
      <App />
    </div>,
  );
  await open();

  const panel = document
    .querySelector("dialog > [tabindex]")
    ?.getBoundingClientRect() as DOMRect;
  const under = bell.element().getBoundingClientRect();
  expect(panel.top).toBeCloseTo(under.bottom + 8, 0);
  expect(panel.right).toBeLessThanOrEqual(1000 - 16);
  expect(panel.bottom).toBeLessThanOrEqual(700 - 16);
});

test("on a phone it's a sheet at the bottom, as wide as the screen", async () => {
  await page.viewport(390, 800);
  render(<App />);
  await open();

  const panel = document
    .querySelector("dialog > [tabindex]")
    ?.getBoundingClientRect() as DOMRect;
  expect(panel.width).toBe(390);
  expect(panel.bottom).toBe(800);
});

test("Escape closes it and gives focus back to the bell", async () => {
  await page.viewport(1000, 800);
  render(<App />);
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  await settled();
  await userEvent.keyboard("{Escape}");

  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(bell).toHaveFocus();
  await expect.element(bell).not.toHaveStyle({ outlineStyle: "none" });
});

test("a press outside closes it", async () => {
  await page.viewport(1000, 800);
  render(<App />);
  await open();
  await userEvent.click(dialog, { position: { x: 900, y: 780 } });

  await expect.element(dialog).not.toBeInTheDocument();
});

test("rows stay in place when a new one arrives above them", async () => {
  await page.viewport(1000, 800);
  render(<App />);
  await open();
  scroller().scrollTop = 200;
  const before = top("Row 4");

  act(() => add());
  await new Promise((done) => setTimeout(done, 400));

  expect(top("Row 4")).toBeCloseTo(before, 0);
  await userEvent.click(page.getByRole("button", { name: "1 new" }));
  await expect.poll(() => scroller().scrollTop).toBe(0);
  await expect
    .element(page.getByRole("button", { name: "Just in", exact: true }))
    .toHaveFocus();
});

test("every small button has a 44px tap area on a phone", async () => {
  await page.viewport(390, 800);
  render(<App />);
  await open();

  for (const name of ["Close", "All", "Mark all as read", "Accept"]) {
    const element = page.getByRole("button", { name, exact: true }).element();
    const { height } = element.getBoundingClientRect();
    // The `after` box reaches past the button.
    const { top: above, bottom: below } = getComputedStyle(element, "::after");
    const extra = [above, below]
      .map((side) => -Number.parseFloat(side) || 0)
      .reduce((sum, side) => sum + side, 0);
    expect(height + extra).toBeGreaterThanOrEqual(43.9);
  }
});

test("with reduced motion, it opens without moving", async () => {
  await page.viewport(1000, 800);
  await setMedia({ reducedMotion: "reduce" });
  reducedMotion.on = true;
  render(<App />);
  await userEvent.click(bell);

  const panel = document.querySelector("dialog > [tabindex]") as HTMLElement;
  expect(getComputedStyle(panel).transform).toBe("none");
});

test("unread titles are bolder, so they don't depend on color", async () => {
  await page.viewport(1000, 800);
  render(<App />);
  await open();

  const weight = (name: string) =>
    Number(
      getComputedStyle(
        page.getByRole("button", { name, exact: true }).element(),
      ).fontWeight,
    );
  expect(weight("Row 0")).toBeGreaterThan(weight("Row 9"));
});

const swing = () =>
  getComputedStyle(bell.element().querySelector("span") as HTMLElement)
    .transform;

test("the bell swings when something new arrives, then rests", async () => {
  render(<App />);
  expect(swing()).toBe("none");
  act(() => add());

  await expect.poll(swing).not.toBe("none");
  await expect.poll(swing, { timeout: 3000 }).toBe("none");
});

test("the bell stays still with reduced motion", async () => {
  reducedMotion.on = true;
  render(<App />);
  act(() => add());
  await new Promise((done) => setTimeout(done, 100));

  expect(swing()).toBe("none");
});

/** Slides a finger sideways over a row, then lifts it. */
async function swipe(
  name: string,
  distance: number,
  pointerType: string,
  back = 0,
) {
  const target = page.getByRole("button", { name, exact: true }).element();
  const { left, top: y } = target.getBoundingClientRect();
  const send = (type: string, x: number) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        isPrimary: true,
        pointerId: 1,
        pointerType,
        clientX: left + x,
        clientY: y,
      }),
    );

  send("pointerdown", 0);
  for (let step = 1; step <= 10; step++) {
    send("pointermove", (distance * step) / 10);
    await new Promise(requestAnimationFrame);
  }
  for (let step = 1; back && step <= 8; step++) {
    send("pointermove", distance - (back * step) / 8);
    await new Promise(requestAnimationFrame);
  }
  // Rests before lifting, so only the distance counts and not the speed.
  if (!back) await new Promise((done) => setTimeout(done, 150));
  send("pointerup", distance - back);
}

for (const { what, distance, pointerType, gone } of [
  {
    what: "a long swipe removes it",
    distance: 160,
    pointerType: "touch",
    gone: true,
  },
  {
    what: "a long swipe the other way does too",
    distance: -160,
    pointerType: "touch",
    gone: true,
  },
  {
    what: "a short swipe doesn't",
    distance: 50,
    pointerType: "touch",
    gone: false,
  },
  {
    what: "a mouse doesn't, because it has the button",
    distance: 160,
    pointerType: "mouse",
    gone: false,
  },
]) {
  test(`swiping a row: ${what}`, async () => {
    await page.viewport(390, 800);
    render(<App />);
    await open();
    await swipe("Row 1", distance, pointerType);

    if (gone)
      await expect
        .element(page.getByRole("button", { name: "Row 1", exact: true }))
        .not.toBeInTheDocument();
    else {
      await new Promise((done) => setTimeout(done, 600));
      await expect
        .element(page.getByRole("button", { name: "Row 1", exact: true }))
        .toBeVisible();
    }
  });
}

test("the row's buttons are words, and show on hover without moving anything", async () => {
  await page.viewport(1000, 800);
  render(<App />);
  await open();
  const height = row("Row 1").first().element().getBoundingClientRect().height;
  const remove = page.getByRole("button", {
    name: "Remove Row 1",
    exact: true,
  });
  expect(remove.element().textContent).toBe("Remove");
  const group = remove.element().parentElement as HTMLElement;
  expect(getComputedStyle(group).opacity).toBe("0");

  await userEvent.hover(row("Row 1").first());

  expect(getComputedStyle(group).opacity).toBe("1");
  expect(row("Row 1").first().element().getBoundingClientRect().height).toBe(
    height,
  );
});

for (const { what, by, hover, stays } of [
  { what: "goes away after a few seconds", by: "mouse", stays: false },
  { what: "stays under the mouse", by: "mouse", hover: true, stays: true },
  { what: "waits for the keyboard", by: "keyboard", stays: true },
]) {
  test(`Undo ${what}`, async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    try {
      await page.viewport(1000, 800);
      render(<App />);
      await open();
      const remove = page.getByRole("button", {
        name: "Remove Row 1",
        exact: true,
      });
      const undo = page.getByRole("button", { name: "Undo" });

      if (by === "mouse") {
        await userEvent.hover(row("Row 1").first());
        await userEvent.click(remove);
      } else {
        await userEvent.keyboard("{Tab}");
        act(() => (remove.element() as HTMLElement).focus());
        await userEvent.keyboard("{Enter}");
      }
      await expect.element(undo).toBeVisible();
      if (hover) await userEvent.hover(undo);

      act(() => vi.advanceTimersByTime(5000));
      // Longer than the bar needs to fade.
      await new Promise((done) => setTimeout(done, 600));
      expect(undo.query()).not.toBeNull();

      act(() => vi.advanceTimersByTime(1500));
      await new Promise((done) => setTimeout(done, 600));
      if (stays) expect(undo.query()).not.toBeNull();
      else expect(undo.query()).toBeNull();

      if (hover) {
        await userEvent.unhover(undo);
        act(() => vi.advanceTimersByTime(6500));
        await expect.poll(() => undo.query()).toBeNull();
      }
    } finally {
      vi.useRealTimers();
    }
  });
}

/** Moves a finger, and says whether the browser may scroll. */
function mayScroll(target: Element) {
  const touch = new Touch({ identifier: 1, target, clientX: 9, clientY: 9 });
  return target.dispatchEvent(
    new TouchEvent("touchmove", {
      bubbles: true,
      cancelable: true,
      touches: [touch],
    }),
  );
}

for (const { what, count, scrolls } of [
  { what: "a long list scrolls", count: 20, scrolls: true },
  { what: "a short list doesn't scroll the page", count: 2, scrolls: false },
]) {
  test(`on a phone, ${what}`, async () => {
    await page.viewport(390, 800);
    render(<App notifications={START.slice(0, count)} />);
    await open();

    const title = page.getByRole("button", { name: "Row 1", exact: true });
    expect(mayScroll(title.element())).toBe(scrolls);
    expect(mayScroll(dialog.element())).toBe(false);
    // On an iPhone, hiding the page's overflow can move the sheet up.
    expect(getComputedStyle(document.documentElement).overflow).toBe("visible");
  });
}

test("a tap on a row that's sliding off doesn't stop it", async () => {
  await page.viewport(390, 800);
  render(<App />);
  await open();
  const target = page.getByRole("button", { name: "Row 1", exact: true });
  const element = target.element();
  await swipe("Row 1", -160, "touch");
  for (const type of ["pointerdown", "pointerup"]) {
    element.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        isPrimary: true,
        pointerId: 2,
        pointerType: "touch",
      }),
    );
  }

  await expect.element(target).not.toBeInTheDocument();
});

test("a swiped row is removed even if the panel closes right away", async () => {
  await page.viewport(390, 800);
  const removed: string[] = [];
  render(<App onRemovedChange={(ids) => removed.push(...ids)} />);
  await open();
  await swipe("Row 1", -160, "touch");
  await userEvent.keyboard("{Escape}");

  await expect.element(dialog).not.toBeInTheDocument();
  expect(removed).toEqual(["1"]);
});

test("a long swipe that's flicked back keeps the row", async () => {
  await page.viewport(390, 800);
  render(<App />);
  await open();
  await swipe("Row 1", 300, "touch", 120);
  await new Promise((done) => setTimeout(done, 800));

  await expect
    .element(page.getByRole("button", { name: "Row 1", exact: true }))
    .toBeVisible();
});

const sheet = () =>
  document.querySelector("dialog > [tabindex]") as HTMLElement;

/** Pulls the sheet down by its title. Lifting the finger is up to the test. */
async function pull(distance: number) {
  const title = page.getByRole("heading", { name: "Notifications" }).element();
  const { left, top: y } = title.getBoundingClientRect();
  const send = (type: string, moved: number) =>
    title.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        isPrimary: true,
        pointerId: 1,
        pointerType: "touch",
        clientX: left,
        clientY: y + moved,
      }),
    );

  send("pointerdown", 0);
  for (let step = 1; step <= 10; step++) {
    send("pointermove", (distance * step) / 10);
    await new Promise(requestAnimationFrame);
  }
  await new Promise((done) => setTimeout(done, 150));
  return () => send("pointerup", distance);
}

for (const reduced of [false, true]) {
  test(`the sheet follows a finger${reduced ? " with reduced motion" : ""}`, async () => {
    await page.viewport(390, 800);
    reducedMotion.on = reduced;
    render(<App />);
    await open();
    const start = sheet().getBoundingClientRect().top;

    const lift = await pull(80);
    // The first few pixels only tell a drag from a tap.
    const moved = sheet().getBoundingClientRect().top - start;
    expect(moved).toBeGreaterThan(70);
    expect(moved).toBeLessThanOrEqual(81);

    lift();
    await expect.poll(() => sheet().getBoundingClientRect().top).toBe(start);
    await expect.element(dialog).toBeVisible();

    (await pull(200))();
    await expect.element(dialog).not.toBeInTheDocument();
  });
}

test("opens in React's strict mode, which runs every effect twice", async () => {
  await page.viewport(1000, 800);
  render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  await open();
  expect(document.querySelector("dialog")?.matches(":modal")).toBe(true);
  await userEvent.keyboard("{Escape}");
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(bell).toHaveFocus();
});

test("the page works again as soon as the panel starts to close", async () => {
  await page.viewport(1000, 800);
  render(
    <div style={{ display: "flex", gap: 600 }}>
      <App />
      <button type="button">Page button</button>
    </div>,
  );
  const other = page.getByRole("button", { name: "Page button" }).element();
  const { left, top: y } = other.getBoundingClientRect();
  await open();
  expect(document.elementFromPoint(left + 5, y + 5)).not.toBe(other);

  await userEvent.keyboard("{Escape}");
  expect(sheet()).not.toBeNull();
  expect(document.elementFromPoint(left + 5, y + 5)).toBe(other);
  expect(document.activeElement).toBe(bell.element());

  // A press on the bell halfway opens it again.
  (bell.element() as HTMLElement).click();
  await settled();
  await new Promise((done) => setTimeout(done, 500));
  await expect.element(dialog).toBeVisible();
  expect(document.querySelector("dialog")?.matches(":modal")).toBe(true);
  expect(document.activeElement).toBe(sheet());
});

function Invites() {
  const [answered, setAnswered] = useState(false);
  return (
    <NotificationInbox
      notifications={START.map((one) => ({
        ...one,
        actions: one.id === "1" && !answered && (
          <NotificationAction onClick={() => setAnswered(true)}>
            Join
          </NotificationAction>
        ),
      }))}
      onReadChange={() => {}}
    />
  );
}

test("focus stays in the row when its buttons go away", async () => {
  await page.viewport(1000, 800);
  render(<Invites />);
  await open();
  const join = page.getByRole("button", { name: "Join" });
  (join.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");

  await expect.element(join).not.toBeInTheDocument();
  await expect
    .element(page.getByRole("button", { name: "Row 1", exact: true }))
    .toHaveFocus();
});

function Pages() {
  const [count, setCount] = useState(8);
  return (
    <NotificationInbox
      notifications={START.slice(0, count)}
      onReadChange={() => {}}
      onLoadMore={count < 20 ? () => setCount(20) : undefined}
    />
  );
}

test("after the last page, focus moves to the first row that was loaded", async () => {
  await page.viewport(1000, 800);
  render(<Pages />);
  await open();
  const older = page.getByRole("button", { name: "Load older" });
  (older.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");

  await expect.element(older).not.toBeInTheDocument();
  await expect
    .element(page.getByRole("button", { name: "Row 8", exact: true }))
    .toHaveFocus();
});

test("removing rows quickly with the keyboard never loses focus", async () => {
  await page.viewport(1000, 800);
  render(<App />);
  await open();
  const remove = (name: string) =>
    page.getByRole("button", { name: `Remove ${name}`, exact: true }).element();

  // Rows 1 and 3 are still closing when the next one goes.
  for (const name of ["Row 1", "Row 3", "Row 2"]) {
    const element = remove(name) as HTMLElement;
    element.focus();
    act(() => element.click());
  }

  await expect
    .element(page.getByRole("button", { name: "Row 4", exact: true }))
    .toHaveFocus();
});

test("rows stay in place when one above changed height before", async () => {
  await page.viewport(1000, 800);
  render(<App />);
  await open();
  scroller().scrollTop = 300;
  act(() => dropActions());
  await new Promise((done) => setTimeout(done, 800));
  const before = top("Row 5");

  act(() => add());
  await new Promise((done) => setTimeout(done, 800));
  expect(top("Row 5")).toBeCloseTo(before, 0);
});

test("opening moves focus to the dialog, with no outline around the screen", async () => {
  await page.viewport(1000, 800);
  render(<App />);
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  await settled();
  await expect.element(dialog).toHaveFocus();
  await expect.element(dialog).toHaveStyle({ outlineStyle: "none" });
});

test("Up and Down go from row to row", async () => {
  await page.viewport(1000, 800);
  render(<App />);
  await open();
  const title = (name: string) =>
    page.getByRole("button", { name, exact: true });

  await userEvent.keyboard("{ArrowDown}");
  await expect.element(title("Row 0")).toHaveFocus();
  // From a button inside a row too.
  await userEvent.keyboard("{Tab}{ArrowDown}");
  await expect.element(title("Row 1")).toHaveFocus();
  await userEvent.keyboard("{ArrowUp}{ArrowUp}");
  await expect.element(title("Row 0")).toHaveFocus();

  for (let step = 0; step < 12; step++) await userEvent.keyboard("{ArrowDown}");
  await expect.element(title("Row 12")).toHaveFocus();
  const box = scroller().getBoundingClientRect();
  const last = row("Row 12").element().getBoundingClientRect();
  expect(last.top).toBeGreaterThanOrEqual(box.top);
  expect(last.bottom).toBeLessThanOrEqual(box.bottom);
});

test("at the top, a new row joins the list, unless the mouse is on it", async () => {
  await page.viewport(1000, 800);
  render(<App />);
  await open();
  const arrived = page.getByRole("button", { name: /new$/ });
  act(() => add());
  await new Promise((done) => setTimeout(done, 800));
  expect(scroller().scrollTop).toBe(0);
  expect(arrived.query()).toBeNull();

  await userEvent.hover(row("Row 1").first());
  const before = top("Row 4");
  act(() => add());
  await new Promise((done) => setTimeout(done, 800));
  await expect.element(arrived).toBeVisible();
  expect(top("Row 4")).toBeCloseTo(before, 0);
});

function Failing() {
  const [status, setStatus] =
    useState<NotificationInboxProps["status"]>("error");
  return (
    <NotificationInbox
      notifications={[]}
      onReadChange={() => {}}
      status={status}
      onRetry={() => setStatus("pending")}
    />
  );
}

test("after Retry, focus moves to the panel", async () => {
  await page.viewport(1000, 800);
  render(<Failing />);
  await open();
  const retry = page.getByRole("button", { name: "Retry" });
  (retry.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");

  await expect.element(retry).not.toBeInTheDocument();
  expect(document.activeElement).toBe(sheet());
});

test("a tap on a sheet that's still opening doesn't stop it", async () => {
  await page.viewport(390, 800);
  render(<App />);
  await userEvent.click(bell);
  await new Promise((done) => setTimeout(done, 60));
  const title = page.getByRole("heading", { name: "Notifications" }).element();
  for (const type of ["pointerdown", "pointerup"]) {
    title.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        isPrimary: true,
        pointerId: 3,
        pointerType: "touch",
      }),
    );
    await new Promise((done) => setTimeout(done, 40));
  }

  await expect.poll(() => sheet().getBoundingClientRect().bottom).toBe(800);
});

test("the panel, rows and buttons follow the corner radius of the brand", async () => {
  await page.viewport(1000, 800);
  const { container } = render(<App />);
  await open();
  const corner = (selector: string) =>
    getComputedStyle(container.querySelector(selector) as Element)
      .borderBottomLeftRadius;
  const corners = (radius: string) => {
    container.style.setProperty("--butterui-radius", radius);
    const action = page.getByRole("button", { name: "Accept" }).element();
    return [
      corner("dialog > div"),
      corner("dialog li"),
      getComputedStyle(action).borderBottomLeftRadius,
    ];
  };

  expect(corners("0.5rem")).toEqual(["16px", "12px", "8px"]);
  expect(corners("0.25rem")).toEqual(["8px", "6px", "4px"]);
  expect(corners("0")).toEqual(["0px", "0px", "0px"]);
  // Bigger corners would cut into the text.
  expect(corners("2rem")).toEqual(["24px", "18px", "32px"]);
});
