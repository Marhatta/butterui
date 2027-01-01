import { render } from "@testing-library/react";
import { MailIcon, MusicIcon, SettingsIcon } from "lucide-react";
import type { CSSProperties } from "react";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoViolations, setMedia } from "@/tests/browser/helpers";
import { reducedMotion } from "@/tests/motion";
import { Dock, DockBadge, DockItem, DockSeparator } from "./dock";

const apps = (
  <div className="p-24">
    <Dock aria-label="Apps">
      <DockItem label="Mail" icon={<MailIcon />} active badge={3} />
      <DockItem label="Music" icon={<MusicIcon />} />
      <DockSeparator />
      <DockItem label="Settings" icon={<SettingsIcon />} href="#settings" />
    </Dock>
  </div>
);

const mail = page.getByRole("button", { name: /^Mail, (open, )?3$/ });
const width = (element: Element) => element.getBoundingClientRect().width;

for (const theme of ["light", "dark"]) {
  test(`passes axe in ${theme} mode`, async () => {
    const { container } = render(
      <div className={`${theme} bg-butterui-background`}>{apps}</div>,
    );

    await expectNoViolations(container);
  });
}

test("Tab shows a focus ring", async () => {
  render(apps);
  await userEvent.tab();

  await expect.element(mail).toHaveFocus();
  await expect.element(mail).toHaveStyle({ outlineStyle: "solid" });
});

test("every item is at least 44px square", () => {
  render(apps);
  const box = mail.element().getBoundingClientRect();

  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
});

test("the item under the mouse grows, and shrinks back when it leaves", async () => {
  render(
    <>
      {apps}
      <button type="button">Elsewhere</button>
    </>,
  );
  const normal = width(mail.element());

  await userEvent.hover(mail);
  await expect.poll(() => width(mail.element())).toBeGreaterThan(normal * 1.2);

  await userEvent.hover(page.getByRole("button", { name: "Elsewhere" }));
  await expect.poll(() => width(mail.element())).toBeCloseTo(normal, 0);
});

test("Tab still reaches the dock when the first item is hidden with CSS", async () => {
  render(
    <div className="p-24">
      <Dock aria-label="Apps">
        <DockItem label="Mail" icon={<MailIcon />} className="hidden" />
        <DockItem label="Music" icon={<MusicIcon />} />
      </Dock>
    </div>,
  );
  await userEvent.tab();

  await expect
    .element(page.getByRole("button", { name: "Music" }))
    .toHaveFocus();
});

test("grown items never overlap their neighbours", async () => {
  render(apps);
  await userEvent.hover(mail);
  await new Promise((resolve) => setTimeout(resolve, 500));

  const music = page.getByRole("button", { name: "Music" }).element();
  expect(mail.element().getBoundingClientRect().right).toBeLessThanOrEqual(
    music.getBoundingClientRect().left + 0.5,
  );
});

test("in a column on the left, items grow to the right without overlapping", async () => {
  render(
    <div className="p-24">
      <Dock aria-label="Apps" side="left">
        <DockItem label="Mail" icon={<MailIcon />} />
        <DockItem label="Music" icon={<MusicIcon />} />
      </Dock>
    </div>,
  );
  const top = page.getByRole("button", { name: "Mail" }).element();
  const next = page.getByRole("button", { name: "Music" }).element();
  const left = top.getBoundingClientRect().left;

  await userEvent.hover(page.getByRole("button", { name: "Mail" }));
  await expect
    .poll(() => top.getBoundingClientRect().height)
    .toBeGreaterThan(52);

  // The left edge stays against the screen edge, and the next item moved down.
  expect(top.getBoundingClientRect().left).toBeCloseTo(left, 0);
  expect(top.getBoundingClientRect().bottom).toBeLessThanOrEqual(
    next.getBoundingClientRect().top + 0.5,
  );
});

test("keyboard focus grows the item too", async () => {
  render(apps);
  const normal = width(mail.element());

  await userEvent.tab();

  await expect.poll(() => width(mail.element())).toBeGreaterThan(normal * 1.2);
});

test("the name shows on hover", async () => {
  render(apps);
  const label = page.getByText("Mail", { exact: true }).nth(0);

  await userEvent.hover(mail);

  await expect.poll(() => getComputedStyle(label.element()).opacity).toBe("1");
});

test("with Reduce Motion, nothing grows", async () => {
  reducedMotion.on = true;
  await setMedia({ reducedMotion: "reduce" });
  render(apps);
  const normal = width(mail.element());

  await userEvent.hover(mail);
  await new Promise((resolve) => setTimeout(resolve, 300));

  expect(width(mail.element())).toBe(normal);
});

test("in high contrast mode items have a border", async () => {
  await setMedia({ forcedColors: "active" });
  render(apps);

  await expect.element(mail).toHaveStyle({ borderTopWidth: "1px" });
});

test("changing the --butterui-raised token changes the items", async () => {
  render(
    <div style={{ "--butterui-raised": "rgb(29, 78, 216)" } as CSSProperties}>
      {apps}
    </div>,
  );

  await expect
    .element(mail)
    .toHaveStyle({ backgroundColor: "rgb(29, 78, 216)" });
});

test("a DockBadge takes your classes", async () => {
  render(
    <Dock aria-label="Apps">
      <DockItem
        label="Mail"
        icon={<MailIcon />}
        badge={<DockBadge className="bg-[rgb(29,78,216)]">3</DockBadge>}
      />
    </Dock>,
  );

  await expect
    .element(page.getByText("3", { exact: true }))
    .toHaveStyle({ backgroundColor: "rgb(29, 78, 216)" });
});

const label = () => page.getByText("Mail", { exact: true }).nth(0).element();
const opacity = (element: Element) => getComputedStyle(element).opacity;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test("a mouse click keeps the grown items grown", async () => {
  render(apps);
  const normal = width(mail.element());

  await userEvent.click(mail);
  await wait(500);

  expect(width(mail.element())).toBeGreaterThan(normal * 1.2);
});

test("the name stays while the pointer moves onto it", async () => {
  render(apps);
  await userEvent.hover(mail);
  await expect.poll(() => opacity(label())).toBe("1");

  await userEvent.hover(page.getByText("Mail", { exact: true }).nth(0));
  await wait(300);

  expect(opacity(label())).toBe("1");
});

test("Escape hides the name, even when focus is outside the dock", async () => {
  render(
    <>
      <button type="button">Elsewhere</button>
      {apps}
    </>,
  );
  page.getByRole("button", { name: "Elsewhere" }).element().focus();
  await userEvent.hover(mail);
  await expect.poll(() => opacity(label())).toBe("1");

  await userEvent.keyboard("{Escape}");

  await expect.poll(() => opacity(label())).toBe("0");
});

test("on a right-to-left page, the left arrow moves to the next item", async () => {
  render(<div dir="rtl">{apps}</div>);
  await userEvent.tab();

  await userEvent.keyboard("{ArrowLeft}");

  await expect
    .element(page.getByRole("button", { name: "Music" }))
    .toHaveFocus();
});

for (const [side, edge] of [
  ["top", "top"],
  ["right", "right"],
] as const) {
  test(`with side="${side}", items grow away from the ${edge} edge`, async () => {
    render(
      <div className="p-24">
        <Dock aria-label="Apps" side={side}>
          <DockItem label="Mail" icon={<MailIcon />} />
          <DockItem label="Music" icon={<MusicIcon />} />
        </Dock>
      </div>,
    );
    const item = page.getByRole("button", { name: "Mail" });
    const before = item.element().getBoundingClientRect()[edge];

    await userEvent.hover(item);
    await expect
      .poll(() => item.element().getBoundingClientRect().height)
      .toBeGreaterThan(52);

    expect(item.element().getBoundingClientRect()[edge]).toBeCloseTo(before, 0);
  });
}

/** Sends what the browser sends for one finger. */
function finger(type: "down" | "move" | "up" | "cancel", x: number, y: number) {
  const target = mail.element();
  const point = { clientX: x, clientY: y };
  const options = { bubbles: true, cancelable: true };
  target.dispatchEvent(
    new PointerEvent(`pointer${type}`, {
      ...options,
      ...point,
      pointerType: "touch",
      isPrimary: true,
    }),
  );
  if (type === "up") target.dispatchEvent(new TouchEvent("touchend", options));
}

function middleOf(element: Element) {
  const box = element.getBoundingClientRect();
  return [box.left + box.width / 2, box.top + box.height / 2] as const;
}

/** Mail and Music, and which of them were pressed. */
async function renderPressable() {
  const pressed: string[] = [];
  render(
    <div className="p-24">
      <Dock aria-label="Apps">
        <DockItem
          label="Mail"
          badge={3}
          icon={<MailIcon />}
          onClick={() => pressed.push("Mail")}
        />
        <DockItem
          label="Music"
          icon={<MusicIcon />}
          onClick={() => pressed.push("Music")}
        />
      </Dock>
      <p className="mt-24">Elsewhere</p>
    </div>,
  );
  // The mouse may still be where the last test left it, over an item.
  await userEvent.hover(page.getByText("Elsewhere"));
  const music = page.getByRole("button", { name: "Music" }).element();
  return { pressed, music };
}

test("an item under a finger grows and shows its name, then goes back", async () => {
  const { pressed } = await renderPressable();
  const normal = width(mail.element());
  const [x, y] = middleOf(mail.element());

  finger("down", x, y);
  await expect.poll(() => width(mail.element())).toBeGreaterThan(normal * 1.2);
  await expect.poll(() => opacity(label())).toBe("1");
  expect(pressed).toEqual([]);

  finger("up", x, y);
  await expect.poll(() => width(mail.element())).toBeCloseTo(normal, 0);
  await expect.poll(() => opacity(label())).toBe("0");
  expect(pressed).toEqual(["Mail"]);
});

test("sliding to another item and lifting presses that one", async () => {
  const { pressed, music } = await renderPressable();
  const normal = width(music);
  const [x, y] = middleOf(music);

  finger("down", ...middleOf(mail.element()));
  finger("move", x, y);
  await expect.poll(() => width(music)).toBeGreaterThan(normal * 1.2);
  finger("up", x, y);

  expect(pressed).toEqual(["Music"]);
});

test("a dock that is scaled down still finds the item under the finger", async () => {
  const pressed: string[] = [];
  render(
    <div style={{ transform: "scale(0.5)", transformOrigin: "0 0" }}>
      <Dock aria-label="Apps">
        <DockItem label="Mail" badge={3} icon={<MailIcon />} />
        {["Music", "Photos", "Trash"].map((name) => (
          <DockItem
            key={name}
            label={name}
            icon={<MusicIcon />}
            onClick={() => pressed.push(name)}
          />
        ))}
      </Dock>
    </div>,
  );
  const trash = page.getByRole("button", { name: "Trash" }).element();
  const [x, y] = middleOf(trash);

  finger("down", x, y);
  finger("up", x, y);

  expect(pressed).toEqual(["Trash"]);
});

test("a slide can start at any angle, without scrolling the page", async () => {
  await renderPressable();
  const dock = page.getByRole("toolbar").element();

  expect(getComputedStyle(dock).touchAction).toBe("pinch-zoom");
});

test("sliding off the dock before lifting presses nothing", async () => {
  const { pressed } = await renderPressable();
  const normal = width(mail.element());
  const [x, y] = middleOf(mail.element());

  finger("down", x, y);
  finger("move", x, y - 100);
  finger("up", x, y - 100);

  await expect.poll(() => width(mail.element())).toBeCloseTo(normal, 0);
  expect(pressed).toEqual([]);
});

test("when the browser takes the finger away, nothing is pressed", async () => {
  const { pressed } = await renderPressable();
  const normal = width(mail.element());
  const [x, y] = middleOf(mail.element());

  finger("down", x, y);
  finger("cancel", x, y);
  finger("up", x, y);

  await expect.poll(() => width(mail.element())).toBeCloseTo(normal, 0);
  expect(pressed).toEqual([]);
});

test("with Reduce Motion, a finger still shows the name", async () => {
  reducedMotion.on = true;
  await setMedia({ reducedMotion: "reduce" });
  await renderPressable();
  const normal = width(mail.element());

  finger("down", ...middleOf(mail.element()));

  await expect.poll(() => opacity(label())).toBe("1");
  expect(width(mail.element())).toBe(normal);
});
