import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import { expectServerMatch } from "@/tests/helpers";
import { reducedMotion } from "@/tests/motion";
import {
  FollowTail,
  FollowTailContent,
  FollowTailPill,
  type FollowTailProps,
} from "./follow-tail";

const VIEW = 100;
const ROW = 20;

// jsdom has no layout, so this gives the scroller a size: 20px for each row.
beforeEach(() => {
  reducedMotion.on = true;
  const rows = (element: Element) =>
    element.querySelector("[role=log]")?.children.length ?? 0;
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(VIEW);
  vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(
    function (this: Element) {
      return Math.max(VIEW, rows(this) * ROW);
    },
  );
});

function Log({
  count,
  ...props
}: Partial<FollowTailProps> & { count: number }) {
  return (
    <FollowTail {...props} aria-label="Log">
      <FollowTailContent>
        {Array.from({ length: count }, (_, index) => index + 1).map((id) => (
          <p key={id}>Line {id}</p>
        ))}
      </FollowTailContent>
    </FollowTail>
  );
}

const log = () => screen.getByRole("region", { name: "Log" });
const pill = () => screen.queryByRole("button");
const fromEnd = () => log().scrollHeight - VIEW - log().scrollTop;

function scrollTo(top: number) {
  act(() => {
    log().scrollTop = top;
    log().dispatchEvent(new Event("scroll"));
  });
}

/** Adds rows, and waits until the scroller has seen them. */
async function show(
  rerender: ReturnType<typeof render>["rerender"],
  ui: Parameters<ReturnType<typeof render>["rerender"]>[0],
) {
  await act(async () => rerender(ui));
}

test("opens at the end and follows new rows", async () => {
  const { rerender } = render(<Log count={20} />);
  expect(fromEnd()).toBe(0);

  await show(rerender, <Log count={30} />);

  expect(fromEnd()).toBe(0);
  expect(pill()).toBeNull();
});

test("works in StrictMode", async () => {
  const ui = (count: number) => (
    <StrictMode>
      <Log count={count} />
    </StrictMode>
  );
  const { rerender } = render(ui(20));
  await show(rerender, ui(30));

  expect(fromEnd()).toBe(0);
});

test("scrolling up tells the app once, and coming back tells it again", () => {
  const onFollowingChange = vi.fn();
  render(<Log count={20} onFollowingChange={onFollowingChange} />);

  scrollTo(200);
  scrollTo(100);
  scrollTo(300);

  expect(onFollowingChange.mock.calls).toEqual([[false], [true]]);
});

test("more than 99 new rows show as 99+", async () => {
  const { rerender } = render(<Log count={20} />);
  scrollTo(100);

  await show(rerender, <Log count={200} />);

  expect(pill()?.textContent).toBe("99+ new, jump to latest");
});

test("pressing the pill follows again", async () => {
  const onFollowingChange = vi.fn();
  render(<Log count={20} onFollowingChange={onFollowingChange} />);
  scrollTo(100);

  await userEvent.click(screen.getByRole("button"));

  expect(onFollowingChange).toHaveBeenLastCalledWith(true);
  expect(fromEnd()).toBe(0);
});

test("when the app keeps `following` on, scrolling up doesn't stop it", async () => {
  const { rerender } = render(<Log count={20} following />);
  scrollTo(100);

  await show(rerender, <Log count={21} following />);

  expect(fromEnd()).toBe(0);
});

test("when the app keeps `following` off, the pill only asks", async () => {
  const onFollowingChange = vi.fn();
  render(
    <Log count={20} following={false} onFollowingChange={onFollowingChange} />,
  );

  await userEvent.click(screen.getByRole("button"));

  expect(onFollowingChange).toHaveBeenCalledWith(true);
  expect(log().scrollTop).toBe(0);
});

test("the first rows of an empty log aren't new", async () => {
  const { rerender } = render(<Log count={0} defaultFollowing={false} />);

  await show(rerender, <Log count={50} defaultFollowing={false} />);

  expect(pill()?.textContent).not.toContain("50 new");
});

test("the pill can say something else", () => {
  render(<Log count={20} defaultFollowing={false} pill="Latest" />);

  expect(pill()?.textContent).toBe("Latest, jump to latest");
});

test("pill={false} hides the pill", () => {
  render(<Log count={20} defaultFollowing={false} pill={false} />);

  expect(pill()).toBeNull();
});

test("a pill's own onClick can stop the jump", async () => {
  render(
    <Log
      count={20}
      defaultFollowing={false}
      pill={<FollowTailPill onClick={(event) => event.preventDefault()} />}
    />,
  );

  await userEvent.click(screen.getByRole("button"));

  expect(log().scrollTop).toBe(0);
});

test("passes native props through", () => {
  render(
    <FollowTail aria-label="Log" id="log" className="h-80">
      <FollowTailContent aria-live="off" className="p-4">
        Hello
      </FollowTailContent>
    </FollowTail>,
  );

  expect(log().id).toBe("log");
  expect(log().className).toContain("h-80");
  expect(screen.getByRole("log").getAttribute("aria-live")).toBe("off");
  expect(screen.getByRole("log").className).toContain("p-4");
});

test("renders on a server", async () => {
  await expectServerMatch(<Log count={3} />, () => {});
});

test("your refs are only called when the elements come and go", () => {
  const ref = vi.fn();
  const contentRef = vi.fn();
  const view = (className: string) => (
    <FollowTail aria-label="Log" ref={ref} className={className}>
      <FollowTailContent ref={contentRef}>Hello</FollowTailContent>
    </FollowTail>
  );
  const { rerender, unmount } = render(view("a"));
  rerender(view("b"));
  expect(ref.mock.calls).toEqual([[log()]]);
  expect(contentRef.mock.calls).toEqual([[screen.getByRole("log")]]);

  unmount();
  expect(ref).toHaveBeenLastCalledWith(null);
});
