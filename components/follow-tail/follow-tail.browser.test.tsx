import { act, render } from "@testing-library/react";
import { type CSSProperties, createRef, type Ref } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoViolations, setMedia } from "@/tests/browser/helpers";
import { reducedMotion } from "@/tests/motion";
import {
  FollowTail,
  FollowTailContent,
  FollowTailPill,
  type FollowTailProps,
} from "./follow-tail";

const ROW = 40;
/** The space that opens up for the "New" line. */
const ROOM = 32;

type LogProps = Partial<FollowTailProps> & {
  ids: number[];
  tall?: number;
  typing?: boolean;
  errors?: number[];
  logRef?: Ref<HTMLElement>;
};

/** A 200px tall log. Every row is 40px, so five are in view. */
function Log({ ids, tall = ROW, typing, errors, logRef, ...props }: LogProps) {
  return (
    <FollowTail
      {...props}
      ref={logRef}
      aria-label="Log"
      className="h-50 bg-butterui-surface"
    >
      <FollowTailContent>
        {ids.map((id, index) => (
          <p
            key={id}
            data-important={errors?.includes(id) ? "error" : undefined}
            style={{ height: index === ids.length - 1 ? tall : ROW }}
          >
            Line {id}
          </p>
        ))}
        {typing && <p data-skip-count>typing</p>}
      </FollowTailContent>
    </FollowTail>
  );
}

const range = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, index) => from + index);

const log = () => page.getByRole("region", { name: "Log" }).element();
const pill = page.getByRole("button", { name: /jump to latest/i });
const fromEnd = () => log().scrollHeight - log().clientHeight - log().scrollTop;
const topOf = (id: number) =>
  page
    .getByText(`Line ${id}`, { exact: true })
    .element()
    .getBoundingClientRect().top;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Waits for the pill to say this. Its full text ends in "jump to latest". */
const expectPill = (text: string) =>
  expect.poll(() => pill.query()?.textContent).toMatch(new RegExp(`^${text}`));

/** Scrolls the way a scrollbar does, and waits until the page heard about it. */
async function scrollTo(top: number) {
  await act(async () => {
    const heard = new Promise((resolve) =>
      log().addEventListener("scroll", resolve, { once: true }),
    );
    log().scrollTop = top;
    await heard;
  });
}

test("opens at the end", () => {
  render(<Log ids={range(0, 50)} />);

  expect(fromEnd()).toBe(0);
});

test("glides to new rows", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  rerender(<Log ids={range(0, 53)} />);

  expect(fromEnd()).toBeGreaterThan(0);
  await expect.poll(fromEnd).toBe(0);
});

test("stays at the end while the last row keeps growing", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  for (let tall = ROW; tall <= 520; tall += 8) {
    rerender(<Log ids={range(0, 50)} tall={tall} />);
    await new Promise(requestAnimationFrame);
  }

  // Close behind while it grows, not only once it stops.
  expect(fromEnd()).toBeLessThan(100);
  await expect.poll(fromEnd).toBe(0);
  await expect.element(pill).not.toBeInTheDocument();
});

test("stays at the end when the scroller gets smaller", async () => {
  render(<Log ids={range(0, 50)} />);
  log().style.height = "100px";
  await wait(50);

  await expect.poll(fromEnd).toBe(0);
});

test("scrolling up pauses, even by a few pixels", async () => {
  const onFollowingChange = vi.fn();
  const { rerender } = render(
    <Log ids={range(0, 50)} onFollowingChange={onFollowingChange} />,
  );
  await scrollTo(log().scrollTop - 6);
  const { scrollTop } = log();
  rerender(<Log ids={range(0, 60)} onFollowingChange={onFollowingChange} />);
  await wait(300);

  expect(log().scrollTop).toBe(scrollTop);
  expect(onFollowingChange.mock.calls).toEqual([[false]]);
});

test("the wheel stops a glide", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  rerender(<Log ids={range(0, 54)} />);
  await wait(40);
  await userEvent.wheel(log(), { delta: { y: -100 } });
  await wait(500);

  expect(fromEnd()).toBeGreaterThan(50);
  await expect.element(pill).toBeVisible();
});

test("the pill counts new rows, goes to the end and follows again", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  await scrollTo(800);
  await expectPill("Jump to latest");

  rerender(<Log ids={range(0, 53)} />);
  await expectPill("3 new, jump to latest");

  await userEvent.click(pill);
  await expect.poll(fromEnd).toBe(0);
  await expect.element(pill).not.toBeInTheDocument();
  expect(document.activeElement).toBe(log());

  rerender(<Log ids={range(0, 56)} />);
  await expect.poll(fromEnd).toBe(0);
});

test("the pill says when the last row grew", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  await scrollTo(800);
  rerender(<Log ids={range(0, 50)} tall={300} />);

  await expectPill("New content, jump to latest");
});

test("scrolling back to the end follows again", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  await scrollTo(800);
  await scrollTo(log().scrollHeight);
  rerender(<Log ids={range(0, 55)} />);

  await expect.poll(fromEnd).toBe(0);
  await expect.element(pill).not.toBeInTheDocument();
});

for (const top of [0, 800]) {
  test(`older rows added above don't move people at ${top}px`, async () => {
    const { rerender } = render(<Log ids={range(0, 50)} />);
    await scrollTo(top);
    const id = top / ROW;
    const before = topOf(id);
    rerender(<Log ids={range(-20, 50)} />);
    await wait(50);

    expect(topOf(id)).toBe(before);
    // They aren't new either.
    await expectPill("Jump to latest");
  });
}

test("a log that drops old lines doesn't move people", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  await scrollTo(800);
  const before = topOf(22);
  for (let start = 1; start <= 5; start++) {
    rerender(<Log ids={range(start, start + 50)} />);
    await wait(20);
  }

  expect(topOf(22)).toBe(before);
  await expectPill("5 new");
});

test("when the rows in view are dropped, people end up at the oldest one left", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  await scrollTo(100);
  rerender(<Log ids={range(4, 54)} />);
  await wait(50);

  // Line 4 is now the first, so people are at the very top.
  expect(log().scrollTop).toBe(0);
});

test("selected text stays put, and the pill offers the rest", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  const line = page.getByText("Line 48", { exact: true }).element();
  document.getSelection()?.selectAllChildren(line);
  const { scrollTop } = log();
  rerender(<Log ids={range(0, 54)} />);
  await wait(300);

  expect(log().scrollTop).toBe(scrollTop);
  await expectPill("4 new");

  await userEvent.click(pill);
  await expect.poll(fromEnd).toBe(0);
});

test("nothing moves while the mouse button is down, then it catches up", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  const { scrollTop } = log();
  const { left, top } = log().getBoundingClientRect();
  log().dispatchEvent(
    new MouseEvent("mousedown", { clientX: left + 5, clientY: top + 5 }),
  );
  rerender(<Log ids={range(0, 54)} />);
  await wait(200);
  expect(log().scrollTop).toBe(scrollTop);

  window.dispatchEvent(new MouseEvent("mouseup"));
  await expect.poll(fromEnd).toBe(0);
});

test("the app can send people to the end", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} following={false} />);
  expect(log().scrollTop).toBe(0);
  rerender(<Log ids={range(0, 51)} following />);

  await expect.poll(fromEnd).toBe(0);
});

test("a cleared log follows again", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  await scrollTo(400);
  rerender(<Log ids={[]} />);
  await wait(50);
  rerender(<Log ids={range(0, 30)} />);

  await expect.poll(fromEnd).toBe(0);
});

test("starts at the top with defaultFollowing={false}", async () => {
  render(<Log ids={range(0, 50)} defaultFollowing={false} />);

  expect(log().scrollTop).toBe(0);
  await expect.element(pill).toBeVisible();
});

test("the pill doesn't make the content longer as it moves in", async () => {
  render(<Log ids={range(0, 50)} />);
  const heights = new Set<number>();
  await scrollTo(800);
  for (let frame = 0; frame < 20; frame++) {
    await new Promise(requestAnimationFrame);
    heights.add(log().scrollHeight);
  }

  expect([...heights]).toEqual([50 * ROW]);
});

test("a short list never shows the pill", async () => {
  render(<Log ids={range(0, 2)} defaultFollowing={false} />);
  await wait(50);

  await expect.element(pill).not.toBeInTheDocument();
});

test("the keyboard scrolls it, and End follows again", async () => {
  render(<Log ids={range(0, 50)} />);
  await userEvent.tab();
  expect(document.activeElement).toBe(log());
  await expect
    .element(page.getByRole("region"))
    .toHaveStyle({ outlineStyle: "solid" });

  await userEvent.keyboard("{Home}");
  await expect.poll(() => log().scrollTop).toBe(0);
  await expect.element(pill).toBeVisible();

  // Chrome ignores a key in the same frame as the last scroll ends.
  await wait(50);
  await userEvent.keyboard("{End}");
  await expect.poll(fromEnd).toBe(0);
  await expect.element(pill).not.toBeInTheDocument();
});

for (const theme of ["light", "dark"]) {
  test(`passes axe in ${theme} mode, with the pill showing`, async () => {
    const ui = (count: number) => (
      <div className={`${theme} bg-butterui-background`}>
        <div className="text-butterui-foreground">
          <Log ids={range(0, count)} />
        </div>
      </div>
    );
    const { container, rerender } = render(ui(50));
    await scrollTo(800);
    rerender(ui(52));
    await expectPill("2 new");
    await wait(600);

    await expectNoViolations(container);
  });
}

test("Tab goes from the log straight to the pill", async () => {
  render(<Log ids={range(0, 50)} />);
  await scrollTo(300);
  await expect.element(page.getByRole("button")).toBeInTheDocument();
  await userEvent.tab();
  await expect.element(page.getByRole("region")).toHaveFocus();
  await userEvent.tab();
  await expect.element(page.getByRole("button")).toHaveFocus();
});

test("the pill's tap area is at least 44px", async () => {
  render(<Log ids={range(0, 50)} defaultFollowing={false} />);
  await wait(600);
  const button = pill.element();
  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;

  for (const [dx, dy] of [
    [21, 0],
    [-21, 0],
    [0, 21],
    [0, -21],
  ] as const) {
    expect(document.elementFromPoint(x + dx, y + dy)).toBe(button);
  }
});

test("with Reduce Motion, it goes to the end at once", async () => {
  reducedMotion.on = true;
  await setMedia({ reducedMotion: "reduce" });
  const { rerender } = render(<Log ids={range(0, 50)} />);
  rerender(<Log ids={range(0, 53)} />);
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);

  expect(fromEnd()).toBe(0);
});

test("the pill keeps its place when long lines scroll sideways", async () => {
  render(
    <FollowTail aria-label="Log" className="h-50 w-75" defaultFollowing={false}>
      <FollowTailContent className="w-max">
        {range(0, 50).map((id) => (
          <p key={id} className="w-250">
            Line {id}
          </p>
        ))}
      </FollowTailContent>
    </FollowTail>,
  );
  await wait(600);
  const before = pill.element().getBoundingClientRect().left;
  log().scrollLeft = 300;
  await wait(50);

  expect(pill.element().getBoundingClientRect().left).toBeCloseTo(before, 0);
});

test("the pill takes your classes, and refs reach the elements", async () => {
  const ref = createRef<HTMLElement>();
  render(
    <div style={{ "--butterui-surface": "rgb(1, 2, 3)" } as CSSProperties}>
      <Log
        logRef={ref}
        ids={range(0, 50)}
        defaultFollowing={false}
        pill={<FollowTailPill className="rounded-none">Latest</FollowTailPill>}
      />
    </div>,
  );

  expect(ref.current).toBe(log());
  await expectPill("Latest, jump to latest");
  await expect
    .element(pill)
    .toHaveStyle({ borderRadius: "0px", backgroundColor: "rgb(1, 2, 3)" });
});

const inBox = (id: number) => topOf(id) - log().getBoundingClientRect().top;

test("stops at the start of a long answer, and the pill goes on to the end", async () => {
  const { rerender } = render(<Log ids={range(0, 20)} stopAtLongRows />);
  for (const tall of [40, 120, 200, 280, 400]) {
    rerender(<Log ids={range(0, 21)} tall={tall} stopAtLongRows />);
    await wait(60);
  }
  await wait(500);
  expect(inBox(20)).toBeCloseTo(16, 0);
  await expectPill("New content, jump to latest");

  // Now they want the end, so it keeps following the same answer.
  await userEvent.click(pill);
  await expect.poll(fromEnd).toBe(0);
  rerender(<Log ids={range(0, 21)} tall={600} stopAtLongRows />);
  await expect.poll(fromEnd).toBe(0);

  // The next long answer stops at its start again.
  rerender(<Log ids={range(0, 22)} stopAtLongRows />);
  await expect.poll(fromEnd).toBe(0);
  rerender(<Log ids={range(0, 22)} tall={500} stopAtLongRows />);
  await expect.poll(() => Math.round(inBox(21))).toBe(16);
});

test("with stopAtLongRows, a list still opens at its end", () => {
  render(<Log ids={range(0, 20)} tall={600} stopAtLongRows />);

  expect(fromEnd()).toBe(0);
});

test("without stopAtLongRows, it follows a long row to its end", async () => {
  const { rerender } = render(<Log ids={range(0, 20)} />);
  rerender(<Log ids={range(0, 21)} tall={600} />);

  await expect.poll(fromEnd).toBe(0);
});

test("rows with data-skip-count aren't new", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  await scrollTo(800);
  rerender(<Log ids={range(0, 50)} typing />);
  await wait(100);
  await expectPill("Jump to latest");

  rerender(<Log ids={range(0, 52)} typing />);
  await expectPill("2 new");
});

const line = () => page.getByText("New", { exact: true });
const lineTop = () => {
  const box = line().element().getBoundingClientRect();
  return box.top + box.height / 2;
};

test("the pill goes to the New line first, then to the end", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} divider />);
  await scrollTo(800);
  await expect.element(line()).not.toBeInTheDocument();

  rerender(<Log ids={range(0, 70)} divider />);
  await expect
    .poll(() => page.getByRole("button").query()?.textContent)
    .toBe("20 new, jump to first new one");
  expect(lineTop()).toBeCloseTo(topOf(50) - ROOM / 2, 0);

  await userEvent.click(page.getByRole("button"));
  await expect.poll(() => Math.round(inBox(50))).toBe(48 + ROOM / 2);
  await expectPill("[0-9]+ new, jump to latest");

  await userEvent.click(pill);
  await expect.poll(fromEnd).toBe(0);
  await expect.element(line()).toBeInTheDocument();

  // One more row after they reached the end makes the line out of date.
  rerender(<Log ids={range(0, 71)} divider />);
  await expect.element(line()).not.toBeInTheDocument();
});

test("the New line moves with its row", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} divider />);
  await scrollTo(800);
  rerender(<Log ids={range(0, 55)} divider />);
  await expect.element(line()).toBeInTheDocument();

  rerender(<Log ids={range(-20, 55)} divider />);
  await wait(50);
  expect(lineTop()).toBeCloseTo(topOf(50) - ROOM / 2, 0);
});

test("with a few new rows, the pill goes straight to the end", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} divider />);
  await scrollTo(800);
  rerender(<Log ids={range(0, 52)} divider />);
  await expect.element(line()).toBeInTheDocument();
  await userEvent.click(page.getByRole("button"));

  await expect.poll(fromEnd).toBe(0);
  await expect.element(line()).toBeVisible();
  await wait(100);
  await expect.element(page.getByRole("button")).not.toBeInTheDocument();
});

test("the count goes down as people read", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} divider />);
  await scrollTo(800);
  rerender(<Log ids={range(0, 70)} divider />);
  await expect.element(line()).toBeInTheDocument();

  // Line 59 is now the last one in view.
  await scrollTo(60 * ROW + ROOM - 200);
  await expectPill("10 new");
  // The line stays where they left off.
  expect(lineTop()).toBeCloseTo(topOf(50) - ROOM / 2, 0);
});

test("rows that arrive on another tab get the New line", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} divider />);
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  rerender(<Log ids={range(0, 52)} divider />);
  await wait(50);
  rerender(<Log ids={range(0, 54)} divider />);
  await wait(50);
  hidden.mockRestore();

  await expect.element(line()).toBeInTheDocument();
  expect(lineTop()).toBeCloseTo(topOf(50) - ROOM / 2, 0);
  await expect.poll(fromEnd).toBe(0);
});

test("the pill says how many new rows are important, and goes to each first", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  await scrollTo(800);
  rerender(<Log ids={range(0, 90)} errors={[10, 60, 75]} />);

  const button = page.getByRole("button");
  const words = () => button.query()?.textContent;
  await expect.poll(words).toBe("40 new, 2 errors, jump to error");

  await userEvent.click(button);
  await expect.poll(() => Math.round(inBox(60))).toBe(48);
  await expect.poll(words).toMatch(/^\d+ new, 1 error, jump to error$/);
  await userEvent.click(button);
  await expect.poll(() => Math.round(inBox(75))).toBe(48);
  await expect.poll(words).toMatch(/^\d+ new, jump to latest$/);
  await userEvent.click(button);
  await expect.poll(fromEnd).toBe(0);
});

const fading = () =>
  [...log().querySelectorAll("p")].filter((row) => row.getAnimations().length)
    .length;

test("a new row fades in", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  rerender(<Log ids={range(0, 51)} />);
  await expect.poll(fading).toBe(1);
  await expect.poll(fading).toBe(0);
});

for (const [name, from, to] of [
  ["many rows at once", 0, 60],
  ["older rows added above", -2, 50],
] as const) {
  test(`${name} don't fade in`, async () => {
    const { rerender } = render(<Log ids={range(0, 50)} />);
    rerender(<Log ids={range(from, to)} />);
    await wait(0);
    expect(fading()).toBe(0);
  });
}

test("rows that come in quickly don't fade in", async () => {
  const { rerender } = render(<Log ids={range(0, 50)} />);
  rerender(<Log ids={range(0, 51)} />);
  await wait(400);
  rerender(<Log ids={range(0, 52)} />);
  await wait(0);
  expect(fading()).toBe(0);
});

test("the fade behind the pill has the scroll area's background", async () => {
  render(<Log ids={range(0, 50)} />);
  await scrollTo(800);
  await expect.element(page.getByRole("button")).toBeInTheDocument();
  const fade = log().querySelector("[style*=mask]");
  if (!fade) throw new Error("No fade");
  expect(getComputedStyle(fade).backgroundColor).toBe(
    getComputedStyle(log()).backgroundColor,
  );
});
