import { render } from "@testing-library/react";
import { useEffect, useRef, useState } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoViolations, setMedia } from "@/tests/browser/helpers";
import { reducedMotion } from "@/tests/motion";
import {
  ProductTour,
  type ProductTourProps,
  type TourStep,
} from "./product-tour";

const STEPS: TourStep[] = [
  { id: "save", target: "#save", title: "Save it", content: "At any time." },
  { id: "deep", target: "#deep", title: "Deep in the page" },
  { id: "end", title: "That's it" },
];

/** A long page with a target at the top and one far down. */
function Page({
  onSave,
  ...props
}: Partial<ProductTourProps> & { onSave?: () => void }) {
  return (
    <main style={{ height: 3000, paddingTop: 100, paddingInline: "20%" }}>
      <h1>Page</h1>
      <button
        type="button"
        id="save"
        onClick={onSave}
        style={{ width: 120, height: 40, borderRadius: 10 }}
      >
        Save
      </button>
      <p id="deep" style={{ marginTop: 1500 }}>
        Deep
      </p>
      <ProductTour steps={STEPS} defaultOpen {...props} />
    </main>
  );
}

const card = page.getByRole("dialog");
const button = (name: string) =>
  page.getByRole("button", { name, exact: true });
const boxOf = (selector: string) =>
  document.querySelector(selector)?.getBoundingClientRect() as DOMRect;
/** What people would press at this spot. */
const at = (x: number, y: number) => document.elementFromPoint(x, y);

/** Waits until the card and the light stop moving. */
async function settled() {
  let last = "";
  await expect
    .poll(
      () => {
        const now = JSON.stringify([
          boxOf("[role=dialog]"),
          boxOf("#deep"),
          boxOf("[role=dialog]")?.width,
        ]);
        const isSame = now === last && now !== "";
        last = now;
        return isSame;
      },
      { interval: 120, timeout: 4000 },
    )
    .toBe(true);
}

for (const theme of ["light", "dark"]) {
  for (const width of [1000, 390]) {
    test(`passes axe in ${theme} mode, ${width}px wide`, async () => {
      await page.viewport(width, 800);
      reducedMotion.on = true;
      const { container } = render(
        <div
          className={`${theme} bg-butterui-background text-butterui-foreground`}
        >
          <Page />
        </div>,
      );
      await settled();
      await expectNoViolations(container);
    });
  }
}

test("the card sits below the target, and the page is blocked", async () => {
  await page.viewport(1000, 800);
  const onSave = vi.fn();
  render(<Page onSave={onSave} />);
  await settled();

  const target = boxOf("#save");
  const box = boxOf("[role=dialog]");
  expect(box.top).toBeCloseTo(target.bottom + 6 + 14, 0);
  expect(box.left + box.width / 2).toBeCloseTo(target.left + 60, 0);
  // The target itself too, unless the step waits for it.
  expect(at(target.left + 5, target.top + 5)?.id).not.toBe("save");
});

test("a click step leaves only the target open", async () => {
  await page.viewport(1000, 800);
  const onSave = vi.fn();
  render(
    <Page
      onSave={onSave}
      steps={[
        { id: "do", target: "#save", title: "Press it", waitFor: "click" },
        { id: "end", title: "Well done" },
      ]}
    />,
  );
  await settled();
  const target = boxOf("#save");
  expect(at(target.left + 5, target.top + 5)?.id).toBe("save");
  expect(at(target.left - 20, target.top)?.closest("main > *")?.id).not.toBe(
    "save",
  );

  await userEvent.click(button("Save"));
  await expect.element(page.getByText("Well done")).toBeVisible();
  expect(onSave).toHaveBeenCalledOnce();
});

test("it scrolls to a target further down, and follows the page after that", async () => {
  await page.viewport(1000, 800);
  render(<Page />);
  await settled();
  await userEvent.click(button("Next"));
  await expect.element(page.getByText("Deep in the page")).toBeVisible();
  await settled();

  const target = boxOf("#deep");
  expect(target.top).toBeGreaterThan(0);
  expect(target.bottom).toBeLessThan(800);

  window.scrollBy({ top: 60, behavior: "instant" });
  // Two frames: one to measure and one to draw. It sticks, without a spring.
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);
  expect(boxOf("[role=dialog]").top).toBeCloseTo(
    boxOf("#deep").bottom + 6 + 14,
    0,
  );
});

test("it follows a target that moves by itself", async () => {
  await page.viewport(1000, 800);
  render(<Page />);
  await settled();
  const before = boxOf("[role=dialog]").top;
  (document.querySelector("h1") as HTMLElement).style.height = "150px";
  await settled();
  expect(boxOf("[role=dialog]").top).toBeGreaterThan(before + 50);
});

test("on a phone it's a sheet at the bottom, or at the top over a low target", async () => {
  await page.viewport(390, 800);
  render(
    <>
      <Page
        steps={STEPS.slice(0, 1).concat({
          id: "tab",
          target: "#tab",
          title: "Tab",
        })}
      />
      <button
        type="button"
        id="tab"
        style={{ position: "fixed", bottom: 0, left: 0, height: 50 }}
      >
        Home
      </button>
    </>,
  );
  await settled();
  expect(boxOf("[role=dialog]").bottom).toBeCloseTo(792, 0);
  expect(boxOf("[role=dialog]").width).toBe(374);

  await userEvent.click(button("Next"));
  await expect.element(page.getByText("Tab", { exact: true })).toBeVisible();
  await settled();
  expect(boxOf("[role=dialog]").top).toBeCloseTo(8, 0);
});

test("the buttons have a 44px tap area", async () => {
  await page.viewport(390, 800);
  render(<Page defaultStep="deep" />);
  await settled();
  for (const name of ["Back", "Next", "Skip tour"]) {
    const box = button(name).element().getBoundingClientRect();
    const middle = box.top + box.height / 2;
    for (const y of [middle - 21.5, middle + 21.5])
      expect(at(box.left + box.width / 2, y)?.textContent, name).toBe(name);
  }
});

test("Next shows a focus ring for keyboard users", async () => {
  await page.viewport(1000, 800);
  render(<Page />);
  await settled();
  await userEvent.keyboard("{Tab}{Tab}");
  await expect.element(button("Next")).toHaveFocus();
  expect(getComputedStyle(button("Next").element()).outlineStyle).toBe("solid");
});

/** An app with its own modal dialog. */
function WithDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
      >
        Share
      </button>
      <dialog ref={dialog} aria-label="Share">
        <input id="people" aria-label="People" />
      </dialog>
      <ProductTour
        steps={[{ id: "people", target: "#people", title: "Add people" }]}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}

test("it works on top of an open dialog, and Escape closes only the tour", async () => {
  await page.viewport(1000, 800);
  render(<WithDialog />);
  await userEvent.click(button("Share"));
  const tour = page.getByRole("dialog", { name: "Add people" });
  await expect.element(tour).toBeVisible();
  await expect.element(button("Done")).toHaveFocus();
  await userEvent.keyboard("{Escape}");
  await expect.element(tour).not.toBeInTheDocument();
  await expect
    .element(page.getByRole("dialog", { name: "Share" }))
    .toBeVisible();
});

test("without focus mode, the page can still be used", async () => {
  await page.viewport(1000, 800);
  const onSave = vi.fn();
  render(<Page focusMode={false} onSave={onSave} />);
  await expect.element(card).toBeVisible();
  await userEvent.click(button("Save"));
  expect(onSave).toHaveBeenCalledOnce();
  await expect.element(card).toBeVisible();
});

test("with reduced motion, everything is in place at once", async () => {
  await page.viewport(1000, 800);
  reducedMotion.on = true;
  await setMedia({ reducedMotion: "reduce" });
  render(<Page />);
  await expect.element(card).toBeVisible();
  await userEvent.click(button("Next"));
  await expect.element(page.getByText("Deep in the page")).toBeVisible();
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);
  expect(boxOf("[role=dialog]").top).toBeCloseTo(
    boxOf("#deep").bottom + 6 + 14,
    0,
  );
});

test("the card keeps an edge in high contrast mode", async () => {
  await page.viewport(1000, 800);
  await setMedia({ forcedColors: "active" });
  render(<Page />);
  await settled();
  expect(getComputedStyle(card.element()).borderTopWidth).toBe("1px");
});

test("it follows the app's colors and corners", async () => {
  await page.viewport(1000, 800);
  render(
    <div
      style={
        {
          "--butterui-primary": "rgb(0, 0, 255)",
          "--butterui-radius": "4px",
        } as React.CSSProperties
      }
    >
      <Page />
    </div>,
  );
  await settled();
  // The mouse may still be where the last test left it, on the button.
  await userEvent.hover(page.getByText("Save it"));
  expect(getComputedStyle(button("Next").element()).backgroundColor).toBe(
    "rgb(0, 0, 255)",
  );
  expect(getComputedStyle(card.element()).borderRadius).toBe("8px");
});

test("the layer can't be scrolled, so the card stays where it belongs", async () => {
  await page.viewport(390, 700);
  render(<Page />);
  await settled();
  const before = boxOf("[role=dialog]");
  const layer = document.querySelector("[role=dialog]")?.closest("[popover]");
  // What the browser does by itself to show a focused button.
  layer?.scrollTo(100, 300);
  expect(layer?.scrollTop).toBe(0);
  expect(boxOf("[role=dialog]").top).toBe(before.top);
});

test("the card and the target stay above the on-screen keyboard", async () => {
  await page.viewport(390, 800);
  render(
    <Page
      steps={[{ id: "deep", target: "#deep", title: "Type", waitFor: "click" }]}
    />,
  );
  await settled();
  // A real keyboard makes only this smaller.
  const viewport = window.visualViewport as VisualViewport;
  const height = vi.spyOn(viewport, "height", "get").mockReturnValue(460);
  await expect.poll(() => Math.round(boxOf("[role=dialog]").bottom)).toBe(452);
  await settled();
  expect(boxOf("#deep").top).toBeGreaterThan(0);
  expect(boxOf("#deep").bottom).toBeLessThan(boxOf("[role=dialog]").top);

  height.mockRestore();
  await expect.poll(() => Math.round(boxOf("[role=dialog]").bottom)).toBe(792);
});

test("it brings a target out from under a sticky header", async () => {
  await page.viewport(1000, 800);
  render(
    <>
      <header
        style={{ position: "fixed", inset: "0 0 auto", height: 80, zIndex: 1 }}
      >
        Header
      </header>
      <Page
        steps={[{ id: "deep", target: "#deep", title: "Deep" }]}
        open={false}
      />
    </>,
  );
  const deep = document.querySelector("#deep") as HTMLElement;
  window.scrollTo({ top: deep.offsetTop - 30, behavior: "instant" });
  expect(boxOf("#deep").top).toBeLessThan(80);
  render(
    <ProductTour
      defaultOpen
      steps={[{ id: "deep", target: "#deep", title: "Deep" }]}
    />,
  );
  await settled();
  expect(boxOf("#deep").top).toBeGreaterThan(80);
});

test("a press on the dark page keeps focus on Next", async () => {
  await page.viewport(1000, 800);
  render(<Page />);
  await expect.element(button("Next")).toHaveFocus();
  await userEvent.click(document.body, { position: { x: 20, y: 700 } });
  await expect.element(button("Next")).toHaveFocus();
});

test("a double press on Next doesn't skip a step", async () => {
  // A sheet, so Next stays under the finger.
  await page.viewport(390, 800);
  const onStepChange = vi.fn();
  render(<Page onStepChange={onStepChange} />);
  await settled();
  await userEvent.dblClick(button("Next"));
  await settled();
  expect(onStepChange).toHaveBeenCalledTimes(1);
});

test("a step can make its own card wider, and it stays in the middle", async () => {
  await page.viewport(1000, 800);
  render(
    <Page
      steps={[{ id: "wide", title: "Wide", className: "w-130" }, ...STEPS]}
    />,
  );
  await settled();
  const wide = boxOf("[role=dialog]");
  expect(wide.width).toBeCloseTo(520, 0);
  expect(wide.x + wide.width / 2).toBeCloseTo(500, -0.5);
  await button("Next").click();
  await settled();
  expect(boxOf("[role=dialog]").width).toBeCloseTo(360, 0);
});

/** A dialog like the ones in shadcn/ui: it hides the page, and keeps focus inside. */
function TrappingDialog({ steps }: { steps: TourStep[] }) {
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const keepFocus = (event: FocusEvent) => {
      if (!content.current?.contains(event.target as Node))
        content.current?.querySelector("input")?.focus();
    };
    document.addEventListener("focusin", keepFocus);
    return () => document.removeEventListener("focusin", keepFocus);
  }, []);

  return (
    <>
      <main aria-hidden="true">
        <ProductTour steps={steps} defaultOpen />
      </main>
      <div role="dialog" aria-label="Share" ref={content}>
        <input id="who" aria-label="Name" />
      </div>
    </>
  );
}

for (const target of ["#who", undefined]) {
  test(`it works on a dialog that hides the page, ${target ? "with" : "without"} a target`, async () => {
    await page.viewport(1000, 800);
    render(<TrappingDialog steps={[{ id: "one", title: "Who?", target }]} />);
    await expect.element(button("Done")).toHaveFocus();
    await userEvent.keyboard("{Tab}");
    await expect.element(button("Done")).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect
      .poll(() => document.querySelector("[data-tour-layer]"))
      .toBe(null);
  });
}

function Menu(props: Partial<ProductTourProps>) {
  const [open, setOpen] = useState(true);
  return (
    <main>
      {open && (
        <div role="menu">
          <button type="button" role="menuitem" id="export">
            Export
          </button>
        </div>
      )}
      <button type="button" id="menu" onClick={() => setOpen(false)}>
        Close
      </button>
      <ProductTour
        defaultOpen
        steps={[
          { id: "one", title: "Export", target: "#export" },
          { id: "two", title: "Done" },
        ]}
        {...props}
      />
    </main>
  );
}

test("it stays when the menu it was in closes", async () => {
  await page.viewport(1000, 800);
  render(<Menu />);
  await expect.element(button("Next")).toHaveFocus();
  expect(
    document.querySelector("[role=menu] [data-tour-layer]"),
  ).not.toBeNull();
  (document.querySelector("#menu") as HTMLElement).click();
  await settled();
  await expect.element(card).toBeVisible();
});

test("holding a key down doesn't run through the steps", async () => {
  await page.viewport(1000, 800);
  const onStepChange = vi.fn();
  render(<Page onStepChange={onStepChange} />);
  await expect.element(button("Next")).toHaveFocus();
  const hold = (key: string) =>
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key,
        repeat: true,
        bubbles: true,
        cancelable: true,
      }),
    );
  // Not stopped would mean that the browser presses the button.
  expect(hold("Enter")).toBe(false);
  hold("ArrowRight");
  await settled();
  expect(onStepChange).not.toHaveBeenCalled();
});

test("a press on the dark page makes the card bump", async () => {
  await page.viewport(1000, 800);
  render(<Page />);
  await settled();
  const before = boxOf("[role=dialog]").width;
  document
    .querySelector("[data-tour-blocker]")
    ?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  await expect
    .poll(() => boxOf("[role=dialog]").width, { interval: 15 })
    .toBeGreaterThan(before + 1);
  await settled();
  expect(boxOf("[role=dialog]").width).toBeCloseTo(before, 0);
});

test("a menu that takes focus late gives it back to the card", async () => {
  await page.viewport(1000, 800);
  const onStepChange = vi.fn();
  render(<Menu onStepChange={onStepChange} />);
  await expect.element(button("Next")).toHaveFocus();
  (document.querySelector("#export") as HTMLElement).focus();
  await expect.element(button("Next")).toHaveFocus();
  // The card is in the menu now, but the arrow keys still move the tour.
  await userEvent.keyboard("{ArrowRight}");
  expect(onStepChange).toHaveBeenCalledWith("two");
});

/** After Skip, a tip that points at Help. */
function WithTip() {
  const [open, setOpen] = useState(true);
  const [hasTip, setTip] = useState(true);
  return (
    <main>
      <button type="button" id="help">
        Help
      </button>
      <ProductTour
        steps={[{ id: "one", title: "First" }, ...STEPS]}
        open={open}
        onOpenChange={setOpen}
      />
      <ProductTour
        steps={[{ id: "tip", title: "It's here", target: "#help" }]}
        focusMode={false}
        open={!open && hasTip}
        onOpenChange={setTip}
      />
    </main>
  );
}

test("a tip can follow right after Skip, and leaves focus on its target", async () => {
  await page.viewport(1000, 800);
  render(<WithTip />);
  await button("Skip tour").click();
  await expect.element(button("Done")).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(button("Help")).toHaveFocus();
});

test("the card stays put while the next page loads, and its button keeps its size", async () => {
  await page.viewport(1000, 800);
  const save = () => document.querySelector("#save") as HTMLElement;
  let finish = () => {};
  render(
    <Page
      steps={[
        { id: "save", target: "#save", title: "Save it" },
        {
          id: "end",
          title: "Ready",
          // Like another page: the old target goes, and the new one is slow.
          prepare: () => {
            save().style.display = "none";
            return new Promise<void>((resolve) => {
              finish = resolve;
            });
          },
        },
      ]}
    />,
  );
  await expect.element(button("Next")).toHaveFocus();
  await settled();
  const before = boxOf("[role=dialog]");
  const width = boxOf("[data-tour-primary]").width;
  await button("Next").click();
  await expect
    .poll(() => document.querySelector("[data-tour-primary] svg"))
    .not.toBeNull();
  await settled();
  expect(boxOf("[role=dialog]").x).toBeCloseTo(before.x, 0);
  expect(boxOf("[role=dialog]").y).toBeCloseTo(before.y, 0);
  expect(boxOf("[data-tour-primary]").width).toBeCloseTo(width, 0);
  finish();
  await expect
    .element(page.getByRole("dialog", { name: "Ready" }))
    .toBeVisible();
});
