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

const mail = page.getByRole("button", { name: "Mail, 3" });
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

test("a finger doesn't make items grow", async () => {
  render(apps);
  const normal = width(mail.element());
  const box = mail.element().getBoundingClientRect();

  mail.element().dispatchEvent(
    new PointerEvent("pointermove", {
      bubbles: true,
      pointerType: "touch",
      clientX: box.left + box.width / 2,
      clientY: box.top + box.height / 2,
    }),
  );
  await new Promise((resolve) => setTimeout(resolve, 300));

  expect(width(mail.element())).toBeCloseTo(normal, 1);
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
