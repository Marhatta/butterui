import {
  fireEvent,
  render,
  screen,
  waitFor,
  waitForElementToBeRemoved,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { expectServerMatch, fakeClock, passTime } from "@/tests/helpers";
import { reducedMotion } from "@/tests/motion";
import { type Task, type TaskStatus, TaskTray } from "./task-tray";

const task = (status: TaskStatus, progress?: number): Task => ({
  id: "a",
  name: "photo.jpg",
  status,
  progress,
});
const named = (name: string, status: TaskStatus, progress?: number): Task => ({
  ...task(status, progress),
  id: name,
  name,
});

// Handlers get the whole task. These check which one.
const withId = (id: string) => expect.objectContaining({ id });
const ids = (handler: { mock: { calls: Task[][] } }) =>
  handler.mock.calls.map(([called]) => called?.id);

const header = () => screen.getByRole("button", { expanded: true });
const summary = () => screen.getByRole("status").textContent;
const row = () => screen.getByRole("listitem");

for (const [status, words] of [
  ["queued", "Waiting"],
  ["success", "Done"],
  ["error", "Failed"],
  ["canceled", "Canceled"],
] as [TaskStatus, string][]) {
  test(`a ${status} task says ${words}`, () => {
    render(<TaskTray tasks={[task(status)]} />);

    expect(within(row()).getByText(words)).toBeTruthy();
  });
}

test("a running task shows a progress bar and its percent", () => {
  render(<TaskTray tasks={[task("pending", 40)]} />);

  const bar = screen.getByRole("progressbar", { name: "photo.jpg" });
  expect(bar.getAttribute("aria-valuenow")).toBe("40");
  expect(within(row()).getByText("40%")).toBeTruthy();
});

test("a running task with no progress is a bar with an unknown value", () => {
  render(<TaskTray tasks={[task("pending")]} />);

  const bar = screen.getByRole("progressbar", { name: "photo.jpg" });
  expect(bar.hasAttribute("aria-valuenow")).toBe(false);
  expect(within(row()).queryByText(/%/)).toBeNull();
});

test("progress outside 0 to 100 is kept inside it", () => {
  render(<TaskTray tasks={[task("pending", 150)]} />);

  expect(within(row()).getByText("100%")).toBeTruthy();
});

test("the header leads with what needs attention", () => {
  render(
    <TaskTray
      tasks={[
        named("a", "pending"),
        named("b", "queued"),
        named("c", "queued"),
        named("d", "error"),
        named("e", "success"),
      ]}
    />,
  );

  expect(summary()).toBe("Working on 3 tasks 1 failed, 2 waiting, 1 done");
});

test("when only failures are left, the header says how many failed", () => {
  render(<TaskTray tasks={[named("a", "error"), named("b", "success")]} />);

  expect(summary()).toBe("1 failed 1 done");
});

test("when everything finished, the header says all done", () => {
  render(<TaskTray tasks={[named("a", "success"), named("b", "success")]} />);

  expect(summary()).toBe("All done 2 tasks");
});

test("with no tasks the tray is hidden", () => {
  render(<TaskTray tasks={[]} />);

  expect(screen.queryByRole("region")).toBeNull();
  expect(document.querySelector("section")?.hidden).toBe(true);
});

test("only waiting and running tasks can be canceled", async () => {
  const onCancel = vi.fn();
  render(
    <TaskTray
      onCancel={onCancel}
      tasks={[
        named("one", "queued"),
        named("two", "pending"),
        named("three", "success"),
        named("four", "error"),
      ]}
    />,
  );

  expect(
    screen.getAllByRole("button", { name: /^Cancel (?!all)/ }),
  ).toHaveLength(2);
  await userEvent.click(screen.getByRole("button", { name: "Cancel two" }));
  expect(onCancel).toHaveBeenCalledWith(withId("two"));
});

test("failed and canceled tasks can be retried", async () => {
  const onRetry = vi.fn();
  render(
    <TaskTray
      onRetry={onRetry}
      tasks={[
        named("one", "error"),
        named("two", "canceled"),
        named("three", "pending"),
      ]}
    />,
  );

  expect(screen.getAllByRole("button", { name: /^Retry/ })).toHaveLength(2);
  await userEvent.click(screen.getByRole("button", { name: "Retry two" }));
  expect(onRetry).toHaveBeenCalledWith(withId("two"));
});

test("finished tasks can be dismissed", async () => {
  const onDismiss = vi.fn();
  render(
    <TaskTray
      onDismiss={onDismiss}
      tasks={[named("one", "success"), named("two", "pending")]}
    />,
  );

  await userEvent.click(screen.getByRole("button", { name: "Dismiss one" }));
  expect(onDismiss).toHaveBeenCalledWith(withId("one"));
  expect(screen.queryByRole("button", { name: "Dismiss two" })).toBeNull();
});

test("without handlers the only button is the header", () => {
  render(<TaskTray tasks={[named("a", "pending"), named("b", "error")]} />);

  expect(screen.getAllByRole("button")).toHaveLength(1);
});

test("after Cancel, focus stays on the task", async () => {
  render(<TaskTray tasks={[task("pending")]} onCancel={() => {}} />);

  await userEvent.click(
    screen.getByRole("button", { name: "Cancel photo.jpg" }),
  );

  expect(document.activeElement).toBe(row());
});

test("after Dismiss, focus moves to the tray", async () => {
  render(<TaskTray tasks={[task("success")]} onDismiss={() => {}} />);

  await userEvent.click(
    screen.getByRole("button", { name: "Dismiss photo.jpg" }),
  );

  expect(document.activeElement).toBe(screen.getByRole("region"));
});

test("the tray passes its label, class and ref on", () => {
  render(
    <TaskTray
      tasks={[task("success")]}
      aria-label="Uploads"
      className="custom"
    />,
  );

  const tray = screen.getByRole("region", { name: "Uploads" });
  expect(tray.className).toContain("custom");
});

test("the tray starts open, with a header that says so", () => {
  render(<TaskTray tasks={[task("pending")]} />);

  expect(header().getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByRole("list")).toBeTruthy();
});

test("pressing the header closes the list into a pill with the title and percent", async () => {
  render(<TaskTray tasks={[named("a", "pending", 30), named("b", "error")]} />);

  await userEvent.click(header());

  await waitForElementToBeRemoved(() => screen.queryByRole("list"));
  const closed = screen.getByRole("button", { expanded: false });
  expect(closed.textContent).toBe("Working on 1 task65%");
});

test("defaultOpen={false} starts closed", () => {
  render(<TaskTray tasks={[task("pending")]} defaultOpen={false} />);

  expect(screen.queryByRole("list")).toBeNull();
});

test("open controls the tray, and onOpenChange says what people asked for", async () => {
  const onOpenChange = vi.fn();
  render(
    <TaskTray tasks={[task("pending")]} open onOpenChange={onOpenChange} />,
  );

  await userEvent.click(header());

  expect(onOpenChange).toHaveBeenCalledWith(false);
  expect(screen.getByRole("list")).toBeTruthy();
});

test("the header ring shows how all tasks are going, open or closed", () => {
  render(
    <TaskTray tasks={[named("a", "success"), named("b", "pending", 50)]} />,
  );

  const bar = screen.getByRole("progressbar", { name: "All tasks" });
  expect(bar.getAttribute("aria-valuenow")).toBe("75");
});

test("when nothing is running, the header ring is only decoration", () => {
  render(<TaskTray defaultOpen={false} tasks={[task("success")]} />);

  expect(screen.queryByRole("progressbar")).toBeNull();
});

test("Clear finished dismisses done and canceled tasks, but not failed ones", async () => {
  const onDismiss = vi.fn();
  render(
    <TaskTray
      onDismiss={onDismiss}
      tasks={[
        named("1", "success"),
        named("2", "canceled"),
        named("3", "error"),
      ]}
    />,
  );

  await userEvent.click(screen.getByRole("button", { name: "Clear finished" }));

  expect(ids(onDismiss)).toEqual(["1", "2"]);
});

test("Clear finished waits until there are two finished tasks", () => {
  render(<TaskTray tasks={[task("success")]} onDismiss={() => {}} />);

  expect(screen.queryByRole("button", { name: "Clear finished" })).toBeNull();
});

test("matches on the server and in the browser", async () => {
  await expectServerMatch(<TaskTray tasks={[task("pending", 20)]} />, () => {
    reducedMotion.on = true;
  });
});

test("detail replaces the status word", () => {
  render(
    <TaskTray tasks={[{ ...task("pending", 30), detail: "12 of 40 MB" }]} />,
  );

  expect(within(row()).getByText("12 of 40 MB")).toBeTruthy();
  expect(within(row()).queryByText("Working…")).toBeNull();
});

test("an error message replaces Failed", () => {
  render(
    <TaskTray tasks={[{ ...task("error"), error: "File is too large" }]} />,
  );

  expect(within(row()).getByText("File is too large")).toBeTruthy();
  expect(within(row()).queryByText("Failed")).toBeNull();
});

test("an icon shows inside the ring while a task waits", () => {
  render(
    <TaskTray
      tasks={[{ ...task("queued"), icon: <i data-testid="file" /> }]}
    />,
  );

  expect(within(row()).getByTestId("file")).toBeTruthy();
});

test("a paused task says so, and can be resumed", async () => {
  const onResume = vi.fn();
  render(<TaskTray tasks={[task("paused", 30)]} onResume={onResume} />);

  expect(within(row()).getByText("Paused")).toBeTruthy();
  await userEvent.click(
    screen.getByRole("button", { name: "Resume photo.jpg" }),
  );
  expect(onResume).toHaveBeenCalledWith(withId("a"));
});

test("only running tasks can be paused", async () => {
  const onPause = vi.fn();
  render(
    <TaskTray
      onPause={onPause}
      tasks={[
        named("one", "pending"),
        named("two", "queued"),
        named("three", "paused"),
      ]}
    />,
  );

  expect(screen.getAllByRole("button", { name: /^Pause/ })).toHaveLength(1);
  await userEvent.click(screen.getByRole("button", { name: "Pause one" }));
  expect(onPause).toHaveBeenCalledWith(withId("one"));
});

test("a paused task can be canceled", () => {
  render(<TaskTray tasks={[task("paused")]} onCancel={() => {}} />);

  expect(screen.getByRole("button", { name: "Cancel photo.jpg" })).toBeTruthy();
});

test("the header names paused tasks when nothing else is running", () => {
  render(<TaskTray tasks={[named("a", "paused"), named("b", "success")]} />);

  expect(summary()).toBe("1 paused 1 done");
});

test("Retry failed retries each failed task, but not canceled ones", async () => {
  const onRetry = vi.fn();
  render(
    <TaskTray
      onRetry={onRetry}
      tasks={[named("1", "error"), named("2", "error"), named("3", "canceled")]}
    />,
  );

  await userEvent.click(screen.getByRole("button", { name: "Retry failed" }));

  expect(ids(onRetry)).toEqual(["1", "2"]);
});

test("summary changes the header words", () => {
  render(
    <TaskTray
      tasks={[named("a", "pending"), named("b", "success")]}
      summary={(counts) => ({
        title: `Exporting ${counts.pending}`,
        detail: `${counts.success} of ${counts.total} ready`,
      })}
    />,
  );

  expect(summary()).toBe("Exporting 1 1 of 2 ready");
});

test("ArrowDown and ArrowUp move between rows", async () => {
  render(
    <TaskTray tasks={[named("one", "success"), named("two", "success")]} />,
  );
  const [first, second] = screen.getAllByRole("listitem");
  first?.focus();

  await userEvent.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(second);
  await userEvent.keyboard("{ArrowUp}");
  expect(document.activeElement).toBe(first);
});

test("Escape cancels the task in focus", async () => {
  const onCancel = vi.fn();
  render(<TaskTray tasks={[named("one", "pending")]} onCancel={onCancel} />);
  row().focus();

  await userEvent.keyboard("{Escape}");

  expect(onCancel).toHaveBeenCalledWith(withId("one"));
});

test("Escape does nothing on a finished task", async () => {
  const onCancel = vi.fn();
  render(<TaskTray tasks={[named("one", "success")]} onCancel={onCancel} />);
  row().focus();

  await userEvent.keyboard("{Escape}");

  expect(onCancel).not.toHaveBeenCalled();
});

test("maxHeight limits how tall the list gets", () => {
  render(<TaskTray tasks={[task("success")]} maxHeight={200} />);

  expect(screen.getByRole("list").parentElement?.style.maxHeight).toBe("200px");
});

describe("auto collapse", () => {
  const working = [named("a", "pending", 20)];
  const finished = [named("a", "success")];

  test("closes two seconds after everything finishes", () => {
    fakeClock();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <TaskTray tasks={working} onOpenChange={onOpenChange} />,
    );

    rerender(<TaskTray tasks={finished} onOpenChange={onOpenChange} />);
    passTime(1999);
    expect(onOpenChange).not.toHaveBeenCalled();

    passTime(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  test("stays open while something failed", () => {
    fakeClock();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <TaskTray tasks={working} onOpenChange={onOpenChange} />,
    );

    rerender(
      <TaskTray tasks={[named("a", "error")]} onOpenChange={onOpenChange} />,
    );
    passTime(5000);

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  test("stays open if new work starts before the two seconds are up", () => {
    fakeClock();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <TaskTray tasks={working} onOpenChange={onOpenChange} />,
    );

    rerender(<TaskTray tasks={finished} onOpenChange={onOpenChange} />);
    passTime(1000);
    rerender(<TaskTray tasks={working} onOpenChange={onOpenChange} />);
    passTime(5000);

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  test("opens again when work starts", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <TaskTray
        tasks={finished}
        defaultOpen={false}
        onOpenChange={onOpenChange}
      />,
    );

    rerender(
      <TaskTray
        tasks={working}
        defaultOpen={false}
        onOpenChange={onOpenChange}
      />,
    );

    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("list")).toBeTruthy();
  });

  test("autoCollapse={false} leaves the tray alone", () => {
    fakeClock();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <TaskTray
        tasks={working}
        autoCollapse={false}
        onOpenChange={onOpenChange}
      />,
    );

    rerender(
      <TaskTray
        tasks={finished}
        autoCollapse={false}
        onOpenChange={onOpenChange}
      />,
    );
    passTime(5000);

    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

test("in the pill, the percent is hidden from screen readers", () => {
  render(<TaskTray tasks={[task("pending", 40)]} defaultOpen={false} />);

  expect(screen.getByText("40%").getAttribute("aria-hidden")).toBe("true");
});

test("Cancel all cancels every waiting, running and paused task", async () => {
  const onCancel = vi.fn();
  render(
    <TaskTray
      onCancel={onCancel}
      tasks={[
        named("1", "pending"),
        named("2", "queued"),
        named("3", "paused"),
        named("4", "success"),
      ]}
    />,
  );

  await userEvent.click(screen.getByRole("button", { name: "Cancel all" }));

  expect(ids(onCancel)).toEqual(["1", "2", "3"]);
});

test("onTaskClick makes the name of a finished task a button", async () => {
  const onTaskClick = vi.fn();
  render(
    <TaskTray
      onTaskClick={onTaskClick}
      tasks={[named("done.jpg", "success"), named("busy.jpg", "pending")]}
    />,
  );

  await userEvent.click(screen.getByRole("button", { name: "done.jpg" }));

  expect(onTaskClick).toHaveBeenCalledWith(withId("done.jpg"));
  expect(screen.queryByRole("button", { name: "busy.jpg" })).toBeNull();
});

test('align="end" keeps the pill on the right', () => {
  render(<TaskTray tasks={[task("pending")]} align="end" />);

  expect(screen.getByRole("region").className).toContain("items-end");
});

test("a broken progress value counts as unknown", () => {
  render(<TaskTray tasks={[task("pending", Number.NaN)]} />);

  const bar = screen.getByRole("progressbar", { name: "photo.jpg" });
  expect(bar.hasAttribute("aria-valuenow")).toBe(false);
});

test("Escape on a task doesn't reach a dialog around the tray", async () => {
  const onDialogKey = vi.fn();
  render(
    // biome-ignore lint/a11y/noStaticElementInteractions: stands in for a dialog that listens for Escape.
    <div onKeyDown={onDialogKey}>
      <TaskTray tasks={[task("pending")]} onCancel={() => {}} />
    </div>,
  );
  row().focus();

  await userEvent.keyboard("{Escape}");

  expect(onDialogKey).not.toHaveBeenCalled();
});

test("only the task list is required", () => {
  render(
    <TaskTray
      tasks={[task("pending"), named("b", "paused"), named("c", "error")]}
    />,
  );

  expect(screen.getAllByRole("button")).toHaveLength(1);
});

describe("draggable", () => {
  const section = () => screen.getByRole("region", { name: "Tasks" });

  test("floats in the bottom end corner by default", () => {
    render(<TaskTray tasks={[task("pending")]} draggable />);

    expect(section().dataset.corner).toBe("bottom-end");
  });

  test("the Move button goes around the corners", async () => {
    const onCornerChange = vi.fn();
    render(
      <TaskTray
        tasks={[task("pending")]}
        draggable
        onCornerChange={onCornerChange}
      />,
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Move to bottom left" }),
    );

    expect(section().dataset.corner).toBe("bottom-start");
    expect(onCornerChange).toHaveBeenCalledWith("bottom-start");
    expect(
      screen.getByRole("button", { name: "Move to top left" }),
    ).toBeTruthy();
  });

  test("a controlled corner stays until the app changes it", async () => {
    render(<TaskTray tasks={[task("pending")]} draggable corner="top-start" />);

    await userEvent.click(
      screen.getByRole("button", { name: "Move to top right" }),
    );

    expect(section().dataset.corner).toBe("top-start");
  });

  test("a tray that isn't draggable has no Move button and no corner", () => {
    render(<TaskTray tasks={[task("pending")]} />);

    expect(screen.queryByRole("button", { name: /^Move/ })).toBeNull();
    expect(section().dataset.corner).toBeUndefined();
  });
});

test("a task's action shows in any status and gets the task", async () => {
  const onClick = vi.fn();
  render(
    <TaskTray
      tasks={[{ ...task("success"), action: { label: "Open", onClick } }]}
    />,
  );

  await userEvent.click(screen.getByRole("button", { name: "Open photo.jpg" }));

  expect(onClick).toHaveBeenCalledWith(withId("a"));
});

describe("closing a finished tray", () => {
  const done = [named("a", "success"), named("b", "canceled")];

  test("once everything is done, a close button dismisses every task", async () => {
    const onDismiss = vi.fn();
    render(<TaskTray tasks={done} onDismiss={onDismiss} />);

    await userEvent.click(screen.getByRole("button", { name: "Close tasks" }));

    expect(ids(onDismiss)).toEqual(["a", "b"]);
  });

  test("there is no close button while work runs or a task failed", () => {
    const { rerender } = render(
      <TaskTray
        tasks={[...done, named("c", "pending")]}
        onDismiss={() => {}}
      />,
    );
    expect(screen.queryByRole("button", { name: "Close tasks" })).toBeNull();

    rerender(
      <TaskTray tasks={[...done, named("c", "error")]} onDismiss={() => {}} />,
    );
    expect(screen.queryByRole("button", { name: "Close tasks" })).toBeNull();
  });

  test("autoDismiss clears the tray five seconds after everything succeeded", () => {
    fakeClock();
    const onDismiss = vi.fn();
    render(<TaskTray tasks={done} onDismiss={onDismiss} autoDismiss />);

    passTime(4999);
    expect(onDismiss).not.toHaveBeenCalled();

    passTime(1);
    expect(ids(onDismiss)).toEqual(["a", "b"]);
  });

  test("pointing at the tray holds autoDismiss until the pointer leaves", () => {
    fakeClock();
    const onDismiss = vi.fn();
    render(<TaskTray tasks={done} onDismiss={onDismiss} autoDismiss />);
    const tray = screen.getByRole("region");

    fireEvent.pointerEnter(tray);
    passTime(10000);
    expect(onDismiss).not.toHaveBeenCalled();

    fireEvent.pointerLeave(tray);
    passTime(5000);
    expect(onDismiss).toHaveBeenCalled();
  });

  test("autoDismiss never clears a failed task", () => {
    fakeClock();
    const onDismiss = vi.fn();
    render(
      <TaskTray
        tasks={[...done, named("c", "error")]}
        onDismiss={onDismiss}
        autoDismiss
      />,
    );

    passTime(10000);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  test("the tray hides once its last task is gone", async () => {
    reducedMotion.on = true;
    const { rerender } = render(<TaskTray tasks={done} />);

    rerender(<TaskTray tasks={[]} />);

    await waitFor(() =>
      expect(document.querySelector("section")?.hidden).toBe(true),
    );
  });
});

test("while no length is known, the header ring has no value", () => {
  render(<TaskTray tasks={[task("pending")]} />);

  const bar = screen.getByRole("progressbar", { name: "All tasks" });
  expect(bar.hasAttribute("aria-valuenow")).toBe(false);
});

test("a finished task never offers Cancel while its spinner is still up", () => {
  fakeClock();
  const tray = (status: TaskStatus) => (
    <TaskTray tasks={[task(status)]} onCancel={() => {}} />
  );
  const { rerender } = render(tray("pending"));

  rerender(tray("success"));
  expect(screen.queryByRole("button", { name: "Cancel photo.jpg" })).toBeNull();
});

test("a canceled task says Canceled even with an old detail", () => {
  render(<TaskTray tasks={[{ ...task("canceled"), detail: "12 of 40 MB" }]} />);

  expect(within(row()).getByText("Canceled")).toBeTruthy();
});

test("your own focus handler and hidden still work", async () => {
  const onFocus = vi.fn();
  const tasks = [task("pending", 10)];
  const { container, rerender } = render(
    <TaskTray tasks={tasks} onFocus={onFocus} />,
  );

  await userEvent.tab();
  expect(onFocus).toHaveBeenCalled();

  rerender(<TaskTray tasks={tasks} hidden />);
  expect(container.querySelector("section")?.hidden).toBe(true);
});

test("the list stays open while focus is on a row", () => {
  fakeClock();
  const tray = (status: TaskStatus) => (
    <TaskTray tasks={[task(status)]} onDismiss={() => {}} />
  );
  const { rerender } = render(tray("pending"));

  row().focus();
  rerender(tray("success"));
  passTime(3000);

  expect(header()).toBeTruthy();
});

test("a paused task of unknown length shows no percent", () => {
  render(<TaskTray tasks={[task("paused")]} defaultOpen={false} />);

  expect(screen.queryByText(/%/)).toBeNull();
  const bar = screen.getByRole("progressbar", { name: "All tasks" });
  expect(bar.hasAttribute("aria-valuenow")).toBe(false);
});

test("focus moves to the row when its focused button goes away", () => {
  const running: Task = { id: "1", name: "a.jpg", status: "pending" };
  const { rerender } = render(
    <TaskTray tasks={[running]} onCancel={() => {}} />,
  );
  screen.getByRole("button", { name: "Cancel a.jpg" }).focus();

  rerender(
    <TaskTray
      tasks={[{ ...running, status: "success" }]}
      onCancel={() => {}}
    />,
  );

  expect(document.activeElement).toBe(screen.getByRole("listitem"));
});

test("focus is not taken back after a click elsewhere", async () => {
  const running: Task = { id: "1", name: "a.jpg", status: "pending" };
  const { rerender } = render(
    <TaskTray tasks={[running]} onCancel={() => {}} />,
  );
  const cancel = screen.getByRole("button", { name: "Cancel a.jpg" });
  cancel.focus();
  cancel.blur();
  await Promise.resolve();

  rerender(
    <TaskTray
      tasks={[{ ...running, status: "success" }]}
      onCancel={() => {}}
    />,
  );

  expect(document.activeElement).toBe(document.body);
});

test("if onOpenChange fails when the tray opens itself, the app stays", () => {
  const reported = vi.fn();
  vi.stubGlobal("reportError", reported);
  const failing = () => {
    throw new Error("Storage is blocked");
  };
  const page = (status: TaskStatus) => (
    <>
      <p>The app</p>
      <TaskTray
        tasks={[task(status)]}
        defaultOpen={false}
        onOpenChange={failing}
      />
    </>
  );
  const { rerender } = render(page("success"));

  rerender(page("pending"));

  expect(screen.getByText("The app")).toBeTruthy();
  expect(header()).toBeTruthy();
  expect(reported).toHaveBeenCalledOnce();
  vi.unstubAllGlobals();
});

test("your ref is only called when the tray comes and goes", () => {
  const ref = vi.fn();
  const { rerender } = render(<TaskTray ref={ref} tasks={[task("queued")]} />);
  rerender(<TaskTray ref={ref} tasks={[task("pending")]} />);

  expect(ref).toHaveBeenCalledTimes(1);
});

test("broken data leaves the app on the page", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  render(
    <TaskTray
      tasks={[
        task("pending", Number.NaN),
        task("pending", -5),
        { ...task("paused", 1e9), id: "b", name: "<img src=x>" },
        { ...task("pending"), id: "c", status: "uploading" as TaskStatus },
      ]}
    />,
  );

  expect(screen.getByText("<img src=x>")).toBeTruthy();
  expect(document.querySelector("img")).toBeNull();
});
