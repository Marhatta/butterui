import { render } from "@testing-library/react";
import type { CSSProperties } from "react";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoViolations } from "@/tests/browser/helpers";
import { type Task, TaskTray } from "./task-tray";

const tasks: Task[] = [
  { id: "1", name: "queued.jpg", status: "queued" },
  { id: "2", name: "running.jpg", status: "pending", progress: 40 },
  { id: "3", name: "unknown.jpg", status: "pending" },
  { id: "4", name: "done.jpg", status: "success" },
  { id: "5", name: "failed.jpg", status: "error" },
  { id: "6", name: "canceled.jpg", status: "canceled" },
  { id: "7", name: "paused.jpg", status: "paused", progress: 30 },
  { id: "8", name: "big.jpg", status: "error", error: "File is too large" },
  {
    id: "9",
    name: "detail.jpg",
    status: "pending",
    progress: 5,
    detail: "2 of 40 MB",
  },
];

const tray = (
  <TaskTray
    tasks={tasks}
    onCancel={() => {}}
    onPause={() => {}}
    onResume={() => {}}
    onRetry={() => {}}
    onDismiss={() => {}}
    onTaskClick={() => {}}
  />
);

for (const theme of ["light", "dark"]) {
  test(`passes axe in ${theme} mode, in every status`, async () => {
    const { container } = render(
      <div className={`${theme} bg-butterui-background p-4`}>{tray}</div>,
    );

    await expectNoViolations(container);
  });
}

test("passes axe while closed", async () => {
  const { container } = render(
    <TaskTray tasks={tasks} defaultOpen={false} onDismiss={() => {}} />,
  );

  await expectNoViolations(container);
});

test("Tab shows a focus ring on the header, then on the first task button", async () => {
  render(tray);
  await userEvent.tab();

  const header = page.getByRole("button", { expanded: true });
  await expect.element(header).toHaveFocus();
  await expect.element(header).not.toHaveStyle({ outlineStyle: "none" });

  await userEvent.tab();
  const cancel = page.getByRole("button", { name: "Cancel queued.jpg" });
  await expect.element(cancel).toHaveFocus();
  await expect.element(cancel).not.toHaveStyle({ outlineStyle: "none" });
});

test("every button has a tap area at least 44px tall", async () => {
  const { container } = render(tray);

  for (const button of container.querySelectorAll("button")) {
    const area = getComputedStyle(button, "::after");
    const height =
      Number.parseFloat(area.height) || button.getBoundingClientRect().height;
    expect(
      height,
      button.textContent || button.ariaLabel || "",
    ).toBeGreaterThanOrEqual(44);
  }
});

test("the tap areas of neighbouring icon buttons do not overlap", () => {
  render(tray);
  const area = (name: string) => {
    const button = page.getByRole("button", { name }).element();
    const box = button.getBoundingClientRect();
    const extra = -Number.parseFloat(getComputedStyle(button, "::after").left);
    return { left: box.left - extra, right: box.right + extra };
  };

  expect(area("Pause running.jpg").right).toBeLessThanOrEqual(
    area("Cancel running.jpg").left,
  );
});

test("with a mouse, a row's buttons appear when it is hovered", async () => {
  render(tray);
  const cancel = page.getByRole("button", { name: "Cancel queued.jpg" });

  await expect.element(cancel).toHaveStyle({ opacity: "0" });
  await userEvent.hover(page.getByText("queued.jpg"));
  await expect.element(cancel).toHaveStyle({ opacity: "1" });
});

test("a long list scrolls instead of growing", async () => {
  const many = Array.from(
    { length: 20 },
    (_, index): Task => ({
      id: String(index),
      name: `file-${index}.jpg`,
      status: "success",
    }),
  );
  const { container } = render(<TaskTray tasks={many} maxHeight={200} />);

  const list = container.querySelector("ul")?.parentElement;
  expect(list?.getBoundingClientRect().height).toBeLessThanOrEqual(200);
  expect(list?.scrollHeight).toBeGreaterThan(200);
});

test("every button shows the hand cursor", async () => {
  const { container } = render(tray);

  for (const button of container.querySelectorAll("button")) {
    expect(getComputedStyle(button).cursor, button.ariaLabel ?? "").toBe(
      "pointer",
    );
  }
});

test("dragging the header and letting go lands in the nearest corner", async () => {
  render(
    <>
      <div data-testid="top-left" className="fixed top-2 left-2 size-4" />
      <TaskTray tasks={tasks} draggable />
    </>,
  );
  const tray = document.querySelector("section") as HTMLElement;
  const header = page.getByRole("button", { expanded: true });

  await userEvent.dragAndDrop(header, page.getByTestId("top-left"));

  await expect.poll(() => tray.dataset.corner).toBe("top-start");
  // The drag doesn't also close the list.
  expect(header.element().getAttribute("aria-expanded")).toBe("true");
});

test("in a real browser, a removed button hands focus to its row", async () => {
  const running: Task = { id: "1", name: "a.jpg", status: "pending" };
  const { rerender } = render(
    <TaskTray tasks={[running]} onCancel={() => {}} />,
  );
  await userEvent.tab();
  await userEvent.tab();
  await expect
    .element(page.getByRole("button", { name: "Cancel a.jpg" }))
    .toHaveFocus();

  rerender(
    <TaskTray
      tasks={[{ ...running, status: "success" }]}
      onCancel={() => {}}
    />,
  );

  await expect.element(page.getByRole("listitem")).toHaveFocus();
});

test("the open tray follows the corner radius of the brand", () => {
  // The frame around the header and the list.
  const corner = (radius?: string) => {
    const { container, unmount } = render(
      <div style={{ "--butterui-radius": radius } as CSSProperties}>
        {tray}
      </div>,
    );
    const surface = container.querySelector("section > div");
    const { borderTopLeftRadius } = getComputedStyle(surface as Element);
    unmount();
    return borderTopLeftRadius;
  };

  expect(corner()).toBe("16px");
  expect(corner("0")).toBe("0px");
  expect(corner("0.25rem")).toBe("8px");
  // Bigger corners would cut into the text.
  expect(corner("2rem")).toBe("24px");
});
