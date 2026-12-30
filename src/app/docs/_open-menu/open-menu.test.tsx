import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { AI_LINKS } from "./ai-links";
import { OpenMenu } from "./open-menu";

const QUESTION =
  "Read https://butterui.dev/docs/components/dock.md, I want to ask questions about it.";

async function openMenu() {
  const user = userEvent.setup();
  render(<OpenMenu markdownUrl="/docs/components/dock.md" />);
  await user.click(screen.getByRole("button", { name: "Open this page in" }));
  return user;
}

test("each AI opens with the question, or copies it first", async () => {
  await openMenu();

  for (const { name, copyFirst } of AI_LINKS) {
    const link = screen.getByRole<HTMLAnchorElement>("link", {
      name: copyFirst ? `Copy and open ${name}` : `Open in ${name}`,
    });
    const values = [...new URL(link.href).searchParams.values()];
    expect(values.includes(QUESTION)).toBe(!copyFirst);
  }
});

test("Gemini can't take a question from a link, so it is copied", async () => {
  const user = await openMenu();

  await user.click(screen.getByRole("link", { name: "Copy and open Gemini" }));

  expect(await navigator.clipboard.readText()).toBe(QUESTION);
});
