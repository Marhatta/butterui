import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HouseIcon, MailIcon, MusicIcon } from "lucide-react";
import { createRef } from "react";
import { expect, test, vi } from "vitest";
import { expectServerMatch } from "@/tests/helpers";
import { Dock, DockBadge, DockItem, DockSeparator } from "./dock";
import { dockPositions } from "./dock-magnify";

// jsdom drops the space after the comma. Real browsers keep it.
const MAIL = /^Mail, open, ?3$/;

const apps = (onClick?: () => void) => (
  <Dock aria-label="Apps">
    <DockItem
      label="Mail"
      icon={<MailIcon />}
      onClick={onClick}
      active
      badge={3}
    />
    <DockItem label="Music" icon={<MusicIcon />} disabled />
    <DockItem label="Home" icon={<HouseIcon />} href="/home" active />
    <DockSeparator />
    <DockItem label="Trash" icon={<MailIcon />} />
  </Dock>
);

test("is a toolbar with the name you give it", () => {
  render(apps());

  expect(screen.getByRole("toolbar", { name: "Apps" })).toBeDefined();
});

test("each item is named by its label", () => {
  render(apps());

  expect(screen.getByRole("button", { name: MAIL })).toBeDefined();
  expect(screen.getByRole("link", { name: "Home" })).toBeDefined();
});

test("an item with href is a link, others are buttons", () => {
  render(apps());

  expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe(
    "/home",
  );
  expect(screen.getByRole("button", { name: MAIL }).getAttribute("type")).toBe(
    "button",
  );
});

test("active marks a link as the current page, and not a button", () => {
  render(apps());

  expect(
    screen.getByRole("link", { name: "Home" }).getAttribute("aria-current"),
  ).toBe("page");
  expect(
    screen.getByRole("button", { name: MAIL }).hasAttribute("aria-current"),
  ).toBe(false);
  expect(
    screen.getByRole("button", { name: "Trash" }).hasAttribute("aria-current"),
  ).toBe(false);
});

test("an active button says it's open, unless it already says more", () => {
  render(
    <Dock aria-label="Apps">
      <DockItem label="Mail" icon={<MailIcon />} badge={3} active />
      <DockItem label="Music" icon={<MailIcon />} active={false} />
      <DockItem label="Menu" icon={<MailIcon />} active aria-expanded />
      <DockItem label="Chat" icon={<MailIcon />} active aria-pressed />
    </Dock>,
  );

  for (const name of [MAIL, "Music", "Menu", "Chat"])
    expect(screen.getByRole("button", { name })).toBeDefined();
});

test("a press runs onClick", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(apps(onClick));

  await user.click(screen.getByRole("button", { name: MAIL }));

  expect(onClick).toHaveBeenCalledOnce();
});

test("Tab stops on the dock once, then leaves it", async () => {
  const user = userEvent.setup();
  render(
    <>
      {apps()}
      <button type="button">After</button>
    </>,
  );

  await user.tab();
  expect(document.activeElement).toBe(
    screen.getByRole("button", { name: MAIL }),
  );

  await user.tab();
  expect(document.activeElement).toBe(
    screen.getByRole("button", { name: "After" }),
  );
});

test("arrow keys, Home and End move between items, skipping disabled ones", async () => {
  const user = userEvent.setup();
  render(apps());
  const focused = () => document.activeElement?.textContent;

  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(focused()).toBe("Home");

  await user.keyboard("{End}");
  expect(focused()).toBe("Trash");

  // Wraps around from the last item to the first.
  await user.keyboard("{ArrowRight}");
  expect(focused()).toBe("Mail, open, 3");

  await user.keyboard("{ArrowLeft}");
  expect(focused()).toBe("Trash");

  await user.keyboard("{Home}");
  expect(focused()).toBe("Mail, open, 3");
});

test("arrow keys stop on items with aria-disabled", async () => {
  const user = userEvent.setup();
  render(
    <Dock aria-label="Apps">
      <DockItem label="Mail" icon={<MailIcon />} />
      <DockItem label="Music" icon={<MusicIcon />} aria-disabled />
    </Dock>,
  );

  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement?.textContent).toBe("Music");
});

test("a separator keeps your style", () => {
  render(
    <Dock aria-label="Apps">
      <DockSeparator data-testid="line" style={{ opacity: 0.5 }} />
    </Dock>,
  );

  expect(screen.getByTestId("line").style.opacity).toBe("0.5");
});

test("Tab comes back to the item used last", async () => {
  const user = userEvent.setup();
  render(
    <>
      {apps()}
      <button type="button">After</button>
    </>,
  );

  await user.tab();
  await user.keyboard("{End}");
  await user.tab();
  await user.tab({ shift: true });

  expect(document.activeElement?.textContent).toBe("Trash");
});

test("a badge is read after the label, and nothing shows without one", () => {
  render(apps());

  expect(screen.getByRole("button", { name: MAIL })).toBeDefined();
  expect(screen.getByRole("button", { name: "Trash" }).textContent).toBe(
    "Trash",
  );
});

test("a DockBadge is used as it is, not wrapped in another", () => {
  render(
    <Dock aria-label="Apps">
      <DockItem
        label="Mail"
        icon={<MailIcon />}
        badge={<DockBadge className="custom">3</DockBadge>}
      />
    </Dock>,
  );
  const badge = screen.getByText("3");

  expect(screen.getByRole("button", { name: /^Mail, ?3$/ })).toBeDefined();
  expect(badge.classList.contains("custom")).toBe(true);
  expect(badge.parentElement?.tagName).toBe("BUTTON");
});

// Like a badge sent from a server component, which arrives as some other
// element that draws a DockBadge later.
function UnreadBadge() {
  return <DockBadge className="custom">3</DockBadge>;
}

test("an element badge is used as it is, even when it isn't a DockBadge itself", () => {
  render(
    <Dock aria-label="Apps">
      <DockItem label="Mail" icon={<MailIcon />} badge={<UnreadBadge />} />
    </Dock>,
  );

  expect(screen.getByText("3").parentElement?.tagName).toBe("BUTTON");
});

test("your own aria-current wins over active", () => {
  render(
    <Dock aria-label="Apps">
      <DockItem label="Mail" icon={<MailIcon />} active aria-current="step" />
      <DockItem
        label="Home"
        icon={<HouseIcon />}
        href="/"
        active
        aria-current="false"
      />
    </Dock>,
  );

  expect(screen.getByRole("button").getAttribute("aria-current")).toBe("step");
  expect(screen.getByRole("link").getAttribute("aria-current")).toBe("false");
});

test("a toolbar can be named by aria-labelledby, and your role wins", () => {
  render(
    <>
      <h2 id="dock-title">Apps</h2>
      <Dock aria-labelledby="dock-title" role="menubar">
        <DockItem label="Mail" icon={<MailIcon />} />
      </Dock>
    </>,
  );

  expect(screen.getByRole("menubar", { name: "Apps" })).toBeDefined();
});

test("a dock on the left or right is a column, moved with up and down", async () => {
  const user = userEvent.setup();
  render(
    <Dock aria-label="Apps" side="left">
      <DockItem label="Mail" icon={<MailIcon />} />
      <DockItem label="Music" icon={<MusicIcon />} />
    </Dock>,
  );
  const focused = () => document.activeElement?.textContent;

  expect(screen.getByRole("toolbar").getAttribute("aria-orientation")).toBe(
    "vertical",
  );
  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(focused()).toBe("Mail");

  await user.keyboard("{ArrowDown}");
  expect(focused()).toBe("Music");

  await user.keyboard("{ArrowUp}");
  expect(focused()).toBe("Mail");
});

test("Escape hides the name labels", async () => {
  const user = userEvent.setup();
  render(apps());

  await user.tab();
  await user.keyboard("{Escape}");

  expect(screen.getByRole("toolbar").hasAttribute("data-quiet")).toBe(true);
});

test("passes refs to the dock, a button and a link", () => {
  const dock = createRef<HTMLDivElement>();
  const button = createRef<HTMLButtonElement>();
  const link = createRef<HTMLAnchorElement>();
  render(
    <Dock ref={dock} aria-label="Apps">
      <DockItem ref={button} label="Mail" icon={<MailIcon />} />
      <DockItem ref={link} label="Home" icon={<HouseIcon />} href="/" />
    </Dock>,
  );

  expect(dock.current).toBe(screen.getByRole("toolbar"));
  expect(button.current).toBe(screen.getByRole("button"));
  expect(link.current).toBe(screen.getByRole("link"));
});

test("the server and the browser render the same thing", async () => {
  await expectServerMatch(apps(), () => {});
});

/** A pretend dock: parts 44px wide with 8px gaps, at known positions. */
function fakeDock(kinds: ("item" | "separator")[], vertical = false) {
  const dock = document.createElement("div");
  let left = 8;
  for (const kind of kinds) {
    const part = document.createElement("div");
    part.dataset.dockPart = kind;
    const width = kind === "item" ? 44 : 1;
    Object.defineProperty(part, vertical ? "offsetTop" : "offsetLeft", {
      value: left,
    });
    Object.defineProperty(part, vertical ? "offsetHeight" : "offsetWidth", {
      value: width,
    });
    dock.append(part);
    left += width + 8;
  }
  Object.defineProperty(dock, vertical ? "offsetHeight" : "offsetWidth", {
    value: left,
  });
  return dock;
}

test("far from the pointer, nothing grows or moves", () => {
  const p = dockPositions(fakeDock(["item", "item", "item"]), 1000, 1.6, 140);

  expect(p.scales).toEqual([1, 1, 1]);
  expect(p.shifts).toEqual([0, 0, 0]);
  expect(p.lengthRatio).toBe(1);
});

test("the item under the pointer grows fully and stays put", () => {
  // The middle item spans 60 to 104, so its center is 82.
  const p = dockPositions(fakeDock(["item", "item", "item"]), 82, 1.6, 140);

  expect(p.scales[1]).toBeCloseTo(1.6);
  expect(p.shifts[1]).toBeCloseTo(0);
});

test("neighbours slide aside by exactly the room the grown items need", () => {
  const p = dockPositions(fakeDock(["item", "item", "item"]), 82, 1.6, 140);
  const [left = 0, middle = 0, right = 0] = p.scales;

  // The left item moves left and the right one moves right, by the same amount.
  expect(p.shifts[0]).toBeCloseTo(-((left - 1) * 22 + (middle - 1) * 22));
  expect(p.shifts[2]).toBeCloseTo((right - 1) * 22 + (middle - 1) * 22);
});

test("separators slide but never grow", () => {
  const p = dockPositions(
    fakeDock(["item", "separator", "item"]),
    30,
    1.6,
    140,
  );

  expect(p.scales[1]).toBe(1);
  expect(p.shifts[1]).toBeGreaterThan(0);
});

test("the background stretches by the total growth", () => {
  const dock = fakeDock(["item", "item", "item"]);
  const p = dockPositions(dock, 82, 1.6, 140);
  const growth = p.scales.reduce((sum, scale) => sum + (scale - 1) * 44, 0);

  expect(p.lengthRatio).toBeCloseTo(1 + growth / dock.offsetWidth);
});

test("a column does the same maths from top to bottom", () => {
  const row = dockPositions(fakeDock(["item", "item", "item"]), 82, 1.6, 140);
  const column = dockPositions(
    fakeDock(["item", "item", "item"], true),
    82,
    1.6,
    140,
    true,
  );

  expect(column.scales).toEqual(row.scales);
  expect(column.shifts).toEqual(row.shifts);
});

test("a hidden part is left out, so the maths stays valid", () => {
  const dock = fakeDock(["item", "item"]);
  // A part with `display: none` measures 0 wide at position 0.
  const hidden = document.createElement("hr");
  hidden.dataset.dockPart = "separator";
  dock.prepend(hidden);

  const p = dockPositions(dock, 0, 1.6, 140);

  expect(p.parts).not.toContain(hidden);
  expect(
    [...p.scales, ...p.shifts, p.backgroundStartShift].every(Number.isFinite),
  ).toBe(true);
});

test("your refs are only called when the elements come and go", () => {
  const dockRef = vi.fn();
  const lineRef = vi.fn();
  const dock = (className: string) => (
    <Dock aria-label="Apps" ref={dockRef} className={className}>
      <DockSeparator ref={lineRef} />
    </Dock>
  );
  const { rerender, unmount } = render(dock("a"));
  rerender(dock("b"));
  expect(dockRef.mock.calls).toEqual([[screen.getByRole("toolbar")]]);
  expect(lineRef.mock.calls).toEqual([[screen.getByRole("separator")]]);

  unmount();
  expect(dockRef).toHaveBeenLastCalledWith(null);
  expect(lineRef).toHaveBeenLastCalledWith(null);
});
