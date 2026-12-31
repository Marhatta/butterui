"use client";

import { type ReactNode, useState } from "react";
import {
  ProductTour,
  type TourStep,
} from "@/components/product-tour/product-tour";

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Every kind of step, with targets in awkward places. */
export default function ProductTourDemo() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState("welcome");
  const [focusMode, setFocusMode] = useState(true);
  const [dark, setDark] = useState(false);
  const [rtl, setRtl] = useState(false);
  const [isSaved, setSaved] = useState(false);
  const [isSlow, setSlow] = useState(false);
  const [isWide, setWide] = useState(false);
  const [presses, setPresses] = useState(0);
  const [log, setLog] = useState("Nothing yet");

  const steps: TourStep[] = [
    {
      id: "welcome",
      title: "No target",
      content: "The card is in the middle of the screen.",
    },
    { id: "corner", target: "#demo-corner", title: "In a corner" },
    {
      id: "click",
      target: "#demo-press",
      title: "Waits for a press",
      content: "It moves on by itself.",
      waitFor: "click",
    },
    {
      id: "value",
      target: "#demo-field",
      title: "Waits for a value",
      content: "An email address, so half a one is not enough.",
      waitFor: "value",
    },
    {
      id: "app",
      target: "#demo-save",
      title: "Waits for the app",
      content: "Saving takes a second. Then the tour goes on.",
      hint: "Press Save to go on.",
      waitFor: () => isSaved,
      prepare: () => setSaved(false),
    },
    { id: "round", target: "#demo-round", title: "Round", side: "right" },
    {
      id: "slow",
      target: "#demo-round",
      title: "Prepared first",
      content: isSlow ? "It took two seconds." : "Turn on Slow to see it wait.",
      prepare: () => wait(isSlow ? 2000 : 0),
    },
    {
      id: "missing",
      target: "#demo-not-there",
      title: "The target is missing",
      content: "The step still shows, and Next works.",
      waitFor: "click",
    },
    {
      id: "scroll",
      target: "#demo-deep",
      title: "Deep in a list",
      content: "Both the list and the page scrolled.",
    },
    {
      id: "tall",
      target: "#demo-tall",
      title: "Taller than the screen",
      content:
        "There is no room beside it, so the card sits on it. This text is a bit longer, to see how it wraps and how the card changes its height.",
    },
    { id: "last", target: "#demo-last", title: "At the end of the page" },
  ];

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className={`${dark ? "dark " : ""}relative flex flex-col gap-8 bg-butterui-background p-4 text-butterui-foreground`}
    >
      <div className="flex justify-between">
        <Press id="demo-corner" onClick={() => setOpen(true)}>
          Start
        </Press>
        <Press onClick={() => setPresses(presses + 1)}>
          Pressed {presses} times
        </Press>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex min-h-11 items-center gap-2">
          Jump to
          <select
            value={step}
            onChange={(event) => setStep(event.target.value)}
            className="min-h-11 bg-butterui-surface px-2 pointer-coarse:text-base"
          >
            {steps.map(({ id }) => (
              <option key={id}>{id}</option>
            ))}
          </select>
        </label>
        <Toggle
          label="Focus mode"
          checked={focusMode}
          onChange={setFocusMode}
        />
        <Toggle label="Dark" checked={dark} onChange={setDark} />
        <Toggle label="Right to left" checked={rtl} onChange={setRtl} />
        <Toggle label="Slow" checked={isSlow} onChange={setSlow} />
        <p>Last event: {log}</p>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <Press id="demo-press" onClick={() => setPresses(presses + 1)}>
          Press me
        </Press>
        <input
          id="demo-field"
          type="email"
          aria-label="Email"
          placeholder="maya@example.com"
          className="h-11 rounded-lg border border-butterui-muted/50 bg-butterui-surface px-3 pointer-coarse:text-base"
        />
        <Press
          id="demo-save"
          onClick={() => wait(1000).then(() => setSaved(true))}
        >
          {isSaved ? "Saved" : "Save"}
        </Press>
        <button
          id="demo-round"
          type="button"
          onClick={() => setWide(!isWide)}
          className={`h-14 cursor-pointer rounded-full bg-butterui-raised ${isWide ? "w-40" : "w-14"}`}
        >
          Aa
        </button>
      </div>
      <div className="h-64 max-w-sm overflow-y-auto rounded-xl border border-butterui-border p-3">
        {Array.from({ length: 30 }, (_, row) => (
          <p
            // biome-ignore lint/suspicious/noArrayIndexKey: the rows never change
            key={row}
            id={row === 22 ? "demo-deep" : undefined}
            className="py-2"
          >
            Row {row + 1}
          </p>
        ))}
      </div>
      <div
        id="demo-tall"
        className="h-[130vh] rounded-xl border border-butterui-border p-4"
      >
        A tall part of the page
      </div>
      <Press id="demo-last" className="self-end">
        The last thing
      </Press>
      <ProductTour
        steps={steps}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          setLog(`open: ${next}`);
        }}
        step={step}
        onStepChange={setStep}
        onFinish={() => setStep("welcome")}
        focusMode={focusMode}
      />
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-butterui-accent"
      />
      {label}
    </label>
  );
}

function Press({
  id,
  onClick,
  className = "",
  children,
}: {
  id?: string;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      className={`min-h-11 cursor-pointer rounded-lg border border-butterui-border bg-butterui-surface px-4 font-medium hover:bg-butterui-raised focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2 ${className}`}
    >
      {children}
    </button>
  );
}
