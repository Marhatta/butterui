import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ChangeEvent, createRef, useState } from "react";
import { expect, test, vi } from "vitest";
import { expectServerMatch } from "@/tests/helpers";
import { GhostField, type GhostFieldProps, GhostHint } from "./ghost-field";

type FieldChange = ChangeEvent<HTMLInputElement | HTMLTextAreaElement>;

const field = () => screen.getByLabelText<HTMLInputElement>("Note");
const ghost = () => document.querySelector("[data-ghost-text]")?.textContent;

/** A field that completes "Hello world", like an app would. */
function Hello(props: Partial<GhostFieldProps>) {
  const [text, setText] = useState("");
  return (
    <GhostField
      {...(props as GhostFieldProps)}
      label="Note"
      value={text}
      onChange={(event: FieldChange) => setText(event.target.value)}
      suggestion={text && "Hello world"}
    />
  );
}

for (const multiline of [false, true]) {
  const kind = multiline ? "textarea" : "input";

  test(`${kind}: Tab adds the suggestion and keeps focus`, async () => {
    const onAccept = vi.fn();
    render(<Hello multiline={multiline as true} onAccept={onAccept} />);

    await userEvent.type(field(), "Hello");
    expect(ghost()).toBe(" world");
    await userEvent.tab();

    expect(field().tagName).toBe(kind.toUpperCase());
    expect(field().value).toBe("Hello world");
    expect(document.activeElement).toBe(field());
    expect(onAccept).toHaveBeenCalledWith(" world");
    expect(ghost()).toBeUndefined();
  });
}

test("says what was added, until the next key", async () => {
  const user = userEvent.setup();
  render(<GhostField label="Note" suggestion="Hi there" />);
  await user.type(screen.getByRole("textbox"), "Hi");
  await user.keyboard("{Tab}");
  expect(screen.getByRole("status").textContent).toBe("Added: there");

  await user.keyboard("!");
  expect(screen.getByRole("status").textContent).toBe("");
});

test("with no suggestion, Tab moves on as usual", async () => {
  render(<GhostField label="Note" />);

  await userEvent.type(field(), "Hi");
  await userEvent.tab();

  expect(document.activeElement).not.toBe(field());
});

test("Shift+Tab still moves back", async () => {
  render(
    <>
      <button type="button">Before</button>
      <GhostField label="Note" suggestion=" there" />
    </>,
  );

  await userEvent.click(field());
  expect(ghost()).toBe(" there");
  await userEvent.tab({ shift: true });

  expect(document.activeElement).toBe(screen.getByRole("button"));
  expect(field().value).toBe("");
});

test("keys used to choose characters are left alone", async () => {
  render(<GhostField label="Note" suggestion=" there" />);
  await userEvent.click(field());

  fireEvent.keyDown(field(), { key: "Tab", isComposing: true });

  expect(field().value).toBe("");
});

test("typing the suggested letters keeps the rest, other letters hide it", async () => {
  // The app is slow here: it never sends a new suggestion.
  render(<GhostField label="Note" suggestion=" there" />);
  await userEvent.type(field(), " t");
  expect(ghost()).toBe("here");

  await userEvent.type(field(), "x");
  expect(ghost()).toBeUndefined();

  await userEvent.keyboard("{Backspace}");
  expect(ghost()).toBe("here");
});

test("screen readers hear whole words once, not again on each key", async () => {
  render(<Hello />);
  const status = screen.getByRole("status");

  await userEvent.type(field(), "H");
  expect(status.textContent).toMatch(/^Suggestion: Hello world \(/);
  await userEvent.type(field(), "ello w");

  expect(ghost()).toBe("orld");
  expect(status.textContent).toMatch(/^Suggestion: Hello world \(/);
});

test("screen readers don't hear the earlier text again", async () => {
  render(
    <GhostField
      label="Note"
      value="Dear Ada, tha"
      onChange={() => {}}
      suggestion="Dear Ada, thank you"
    />,
  );

  await userEvent.click(field());

  expect(screen.getByRole("status").textContent).toMatch(
    /^Suggestion: thank you \(/,
  );
});

test("after Escape, the same suggestion stays away while people type", async () => {
  render(<Hello />);
  await userEvent.type(field(), "He");
  await userEvent.keyboard("{Escape}");

  await userEvent.type(field(), "ll");
  expect(ghost()).toBeUndefined();

  // An empty field is a fresh start, as this app then suggests nothing.
  await userEvent.clear(field());
  await userEvent.type(field(), "H");
  expect(ghost()).toBe("ello world");
});

test("the same words show again after different text", async () => {
  const at = (value: string, suggestion: string) => (
    <GhostField
      label="Note"
      value={value}
      onChange={() => {}}
      suggestion={suggestion}
    />
  );
  const view = render(at("Hi,", "Hi, how are you?"));
  await userEvent.click(field());
  expect(ghost()).toBe(" how are you?");

  view.rerender(at("Hey,", "Hey, how are you?"));

  expect(ghost()).toBe(" how are you?");
});

test("capital letters don't matter", async () => {
  render(<GhostField label="Note" suggestion="Berlin" />);

  await userEvent.type(field(), "ber");

  expect(ghost()).toBe("lin");
});

test("holding the arrow key to reach the end accepts nothing", async () => {
  render(<GhostField label="Note" suggestion=" there" />);
  await userEvent.click(field());

  fireEvent.keyDown(field(), { key: "ArrowRight", repeat: true });

  expect(field().value).toBe("");
  expect(ghost()).toBe(" there");
});

test("new text from your app hides a suggestion that no longer fits", async () => {
  const at = (value: string) => (
    <GhostField
      label="Note"
      value={value}
      suggestion="Hi there"
      readOnly={false}
      onChange={() => {}}
    />
  );
  const view = render(at("Hi"));
  await userEvent.click(field());
  expect(ghost()).toBe(" there");

  view.rerender(at("Bye"));

  expect(ghost()).toBeUndefined();
});

for (const [system, key, other] of [
  ["Macintosh", "Alt", "Control"],
  ["Windows", "Control", "Alt"],
] as const) {
  test(`on ${system}, ${key} and the right arrow accept one word`, async () => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue(system);
    const onAccept = vi.fn();
    render(
      <GhostField
        label="Note"
        suggestion=" there, old friend"
        onAccept={onAccept}
      />,
    );
    await userEvent.click(field());

    await userEvent.keyboard(`{${other}>}{ArrowRight}{/${other}}`);
    expect(field().value).toBe("");
    await userEvent.keyboard(`{${key}>}{ArrowRight}{/${key}}`);

    expect(field().value).toBe(" there,");
    expect(onAccept).toHaveBeenCalledWith(" there,");
    expect(ghost()).toBe(" old friend");
  });
}

test("the right arrow accepts everything", async () => {
  render(<GhostField label="Note" suggestion=" there" />);
  await userEvent.click(field());

  await userEvent.keyboard("{ArrowRight}");

  expect(field().value).toBe(" there");
  expect(ghost()).toBeUndefined();
});

test("in right-to-left text, the left arrow accepts", async () => {
  render(
    <GhostField
      label="Note"
      style={{ direction: "rtl" }}
      suggestion=" there"
    />,
  );
  await userEvent.click(field());

  await userEvent.keyboard("{ArrowRight}");
  expect(field().value).toBe("");
  await userEvent.keyboard("{ArrowLeft}");

  expect(field().value).toBe(" there");
});

test("tapping the faint words accepts them and keeps focus", async () => {
  render(<GhostField label="Note" suggestion=" there" />);
  await userEvent.click(field());

  // The layer ignores a mouse, and CSS turns taps on for touch screens.
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  await user.click(document.querySelector("[data-ghost-text]") as Element);

  expect(field().value).toBe(" there");
  expect(document.activeElement).toBe(field());
});

test("Escape hides only the suggestion, then works as usual", async () => {
  const onDismiss = vi.fn();
  const dialogKey = vi.fn();
  render(
    // biome-ignore lint/a11y/noStaticElementInteractions: stands in for a dialog.
    <div onKeyDown={dialogKey}>
      <GhostField label="Note" suggestion=" there" onDismiss={onDismiss} />
    </div>,
  );
  await userEvent.click(field());

  await userEvent.keyboard("{Escape}");
  expect(ghost()).toBeUndefined();
  expect(onDismiss).toHaveBeenCalledWith(" there");
  expect(dialogKey).not.toHaveBeenCalled();

  await userEvent.keyboard("{Escape}");
  expect(dialogKey).toHaveBeenCalledTimes(1);
  expect(onDismiss).toHaveBeenCalledTimes(1);
});

test("typing hides an old suggestion until a new one comes", async () => {
  const view = render(<GhostField label="Note" suggestion=" there" />);
  await userEvent.click(field());
  expect(ghost()).toBe(" there");

  await userEvent.type(field(), "x");
  expect(ghost()).toBeUndefined();

  view.rerender(<GhostField label="Note" suggestion="x marks the spot" />);
  expect(ghost()).toBe(" marks the spot");
});

test("shows only while the caret is at the end of the focused field", async () => {
  render(<GhostField label="Note" defaultValue="Hi" suggestion="Hi there" />);
  expect(ghost()).toBeUndefined();

  await userEvent.click(field());
  expect(ghost()).toBe(" there");

  await userEvent.keyboard("{ArrowLeft}");
  expect(ghost()).toBeUndefined();
  await userEvent.keyboard("{ArrowRight}");
  expect(ghost()).toBe(" there");

  await userEvent.click(document.body);
  expect(ghost()).toBeUndefined();
});

test("an email field, which hides its caret, offers nothing and keeps its text", async () => {
  render(
    <GhostField
      label="Note"
      type="email"
      defaultValue="ada@g"
      suggestion="ada@gmail.com"
    />,
  );

  await userEvent.click(field());
  expect(ghost()).toBeUndefined();
  await userEvent.tab();

  expect(field().value).toBe("ada@g");
});

test("a read-only field shows no suggestion", async () => {
  render(<GhostField label="Note" readOnly suggestion=" there" />);

  await userEvent.click(field());

  expect(ghost()).toBeUndefined();
});

test("accepting stops at maxLength, and reports only what fit", async () => {
  const onAccept = vi.fn();
  render(
    <GhostField
      label="Note"
      maxLength={4}
      suggestion=" there"
      onAccept={onAccept}
    />,
  );

  await userEvent.click(field());
  await userEvent.tab();

  expect(field().value).toBe(" the");
  expect(onAccept).toHaveBeenCalledWith(" the");
});

test("Tab moves on when a suggestion could not be added", async () => {
  // An input drops line breaks, so nothing changes here.
  render(<GhostField label="Note" suggestion={"\n"} />);
  await userEvent.click(field());

  await userEvent.tab();
  await userEvent.tab();

  expect(document.activeElement).not.toBe(field());
});

test("a field that becomes read-only stops offering words", async () => {
  const view = render(<GhostField label="Note" suggestion=" there" />);
  await userEvent.click(field());
  expect(ghost()).toBe(" there");

  view.rerender(<GhostField label="Note" suggestion=" there" readOnly />);
  await userEvent.tab();

  expect(field().value).toBe("");
});

test("a button inside the label keeps its own keys", async () => {
  const label = (
    <>
      Note <button type="button">Help</button>
    </>
  );
  render(<GhostField label={label} suggestion=" there" />);

  await userEvent.tab();

  expect(document.activeElement).toBe(screen.getByRole("button"));
  expect(ghost()).toBeUndefined();
});

test("shows in a field that has autoFocus", () => {
  render(<GhostField label="Note" autoFocus suggestion=" there" />);

  expect(ghost()).toBe(" there");
});

test("a function ref runs once, not on every render", () => {
  const ref = vi.fn();
  const view = render(<GhostField ref={ref} label="Note" />);
  view.rerender(<GhostField ref={ref} label="Note" suggestion=" there" />);

  expect(ref).toHaveBeenCalledTimes(1);
});

test("a full field shows no suggestion", async () => {
  render(
    <GhostField
      label="Note"
      defaultValue="Hi"
      maxLength={2}
      suggestion="Hi there"
    />,
  );

  await userEvent.click(field());

  expect(ghost()).toBeUndefined();
});

test("a field that keeps its own text sends the accepted words with a form", async () => {
  const onChange = vi.fn();
  const { container } = render(
    <form>
      <GhostField
        label="Note"
        name="note"
        defaultValue="Hi"
        suggestion="Hi there"
        onChange={(event) => onChange(event.target.value)}
      />
    </form>,
  );

  await userEvent.click(field());
  await userEvent.tab();

  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledWith("Hi there");
  const form = container.querySelector("form") as HTMLFormElement;
  expect(new FormData(form).get("note")).toBe("Hi there");
});

test("your own onKeyDown runs first and can keep Tab", async () => {
  render(
    <GhostField
      label="Note"
      suggestion=" there"
      onKeyDown={(event) => event.preventDefault()}
    />,
  );

  await userEvent.click(field());
  await userEvent.tab();

  expect(field().value).toBe("");
});

test("screen readers hear the suggestion and the keys", async () => {
  render(<GhostField label="Note" suggestion=" there" />);
  const status = screen.getByRole("status");
  expect(status.textContent).toBe("");

  await userEvent.click(field());

  expect(status.textContent).toBe(
    "Suggestion: there (Tab to accept, Escape to dismiss)",
  );
  expect(
    document.querySelector("[data-ghost-text]")?.closest("[aria-hidden]"),
  ).not.toBeNull();
});

test("the placeholder makes room for a suggestion in an empty field", async () => {
  render(<GhostField label="Note" placeholder="Write" suggestion="Dear" />);
  expect(field().placeholder).toBe("Write");

  await userEvent.click(field());

  expect(field().placeholder).toBe("");
});

test("ref and native props reach the field", () => {
  const ref = createRef<HTMLInputElement>();
  render(<GhostField ref={ref} label="Note" name="note" required />);

  expect(ref.current).toBe(field());
  expect(field().name).toBe("note");
  expect(field().required).toBe(true);
});

test("the server and the browser render the same thing", async () => {
  await expectServerMatch(
    <GhostField label="Note" defaultValue="Hi" suggestion=" there" />,
    () => {},
  );
});

test("a hint after the words shows the key, and can be changed or hidden", async () => {
  const hint = () => document.querySelector("kbd");
  const at = (props: Partial<GhostFieldProps>) => (
    <GhostField
      {...(props as GhostFieldProps)}
      label="Note"
      suggestion=" there"
    />
  );
  const view = render(at({}));
  await userEvent.click(field());
  expect(hint()?.textContent).toContain("Tab");

  view.rerender(at({ hint: "→" }));
  expect(hint()?.textContent).toBe("→");

  view.rerender(at({ hint: <GhostHint className="mine">OK</GhostHint> }));
  expect(document.querySelectorAll("kbd")).toHaveLength(1);
  expect(hint()?.className).toContain("mine");

  view.rerender(at({ hint: false }));
  expect(hint()).toBeNull();
});

test("a curly quote from a phone fits a suggestion with a straight one", async () => {
  render(<GhostField label="Note" suggestion="I'll be there" />);

  await userEvent.type(field(), "I’ll");

  expect(ghost()).toBe(" be there");
});

for (const [language, text, word] of [
  ["Japanese", "東京に行きます", "東京"],
  ["Chinese", "你好世界", "你好"],
] as const) {
  test(`accepts one word in ${language}, which has no spaces`, async () => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Windows");
    render(<GhostField label="Note" suggestion={text} />);
    await userEvent.click(field());

    await userEvent.keyboard("{Control>}{ArrowRight}{/Control}");

    expect(field().value).toBe(word);
  });
}

test("in the middle of a Hindi letter, the leftover mark stays hidden", async () => {
  // The letter is typed, but not its vowel mark. Alone, a mark shows as "◌ै".
  render(<GhostField label="Note" defaultValue="ह" suggestion="है न" />);

  await userEvent.click(field());
  expect(ghost()).toBe(" न");
  await userEvent.tab();

  expect(field().value).toBe("है न");
});

test("no suggestion yet, sent as null, is the same as none", async () => {
  // Plain JavaScript and JSON often have null here.
  const none = null as unknown as undefined;
  render(<GhostField label="Note" suggestion={none} />);

  await userEvent.type(field(), "Hi");

  expect(field().value).toBe("Hi");
  expect(ghost()).toBeUndefined();
});

test("a password field offers nothing, so its text is never copied", async () => {
  render(<GhostField label="Note" type="password" suggestion="secret123" />);

  await userEvent.type(field(), "secret");

  expect(ghost()).toBeUndefined();
  expect(document.body.textContent).not.toContain("secret");
});

test("if onAccept fails, Tab still leaves the field next time", async () => {
  const onError = (event: ErrorEvent) => event.preventDefault();
  window.addEventListener("error", onError);
  const failing = () => {
    throw new Error("onAccept failed");
  };
  render(<GhostField label="Note" suggestion="Hello" onAccept={failing} />);
  await userEvent.click(field());

  await userEvent.tab().catch(() => {});
  await userEvent.clear(field());
  expect(ghost()).toBeUndefined();
  window.removeEventListener("error", onError);
});
