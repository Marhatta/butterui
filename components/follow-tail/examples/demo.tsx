"use client";

import { type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import {
  FollowTail,
  FollowTailContent,
  FollowTailPill,
  type FollowTailProps,
} from "@/components/follow-tail/follow-tail";

const SPEEDS = { Stopped: 0, Slow: 1200, Fast: 120, "Very fast": 16 };
type Speed = keyof typeof SPEEDS;

/** Every kind of scroller, all fed by the same rows. */
export default function FollowTailDemo() {
  const [dark, setDark] = useState(false);
  const [rtl, setRtl] = useState(false);
  const [short, setShort] = useState(false);
  const [speed, setSpeed] = useState<Speed>("Slow");
  const [{ first, last }, setRange] = useState({ first: 1, last: 30 });
  const [words, setWords] = useState(1);
  const [errors, setErrors] = useState<number[]>([]);
  const [log, setLog] = useState("Nothing yet");

  const add = (count: number) =>
    setRange((range) => ({ ...range, last: range.last + count }));

  useEffect(() => {
    if (!SPEEDS[speed]) return;
    const timer = setInterval(() => {
      setRange((range) => ({ ...range, last: range.last + 1 }));
    }, SPEEDS[speed]);
    return () => clearInterval(timer);
  }, [speed]);

  const rows = Array.from(
    { length: Math.max(0, last - first + 1) },
    (_, index) => first + index,
  );
  const line = useRef<HTMLElement>(null);

  /** Scrolls up first, because the line only shows for rows people missed. */
  function showLine() {
    if (line.current) line.current.scrollTop -= 200;
    // The scroll event comes a frame later. Rows added before it would count
    // as seen.
    requestAnimationFrame(() => requestAnimationFrame(() => add(8)));
  }

  const shared = {
    rows,
    errors,
    words,
    onFollowingChange: (following: boolean) =>
      setLog(following ? "Following" : "Paused"),
    className: `${short ? "h-28" : "h-56"} rounded-xl border border-butterui-border bg-butterui-surface`,
  };

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className={`${dark ? "dark " : ""}flex min-h-screen flex-col gap-6 bg-butterui-background p-6 text-butterui-foreground`}
    >
      <div className="flex flex-wrap items-center gap-x-4">
        <label className="flex min-h-11 items-center gap-2">
          New rows
          <select
            value={speed}
            onChange={(event) => setSpeed(event.target.value as Speed)}
            className="min-h-11 bg-butterui-surface px-2 pointer-coarse:text-base"
          >
            {Object.keys(SPEEDS).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <Toggle label="Dark" checked={dark} onChange={setDark} />
        <Toggle label="Right to left" checked={rtl} onChange={setRtl} />
        <Toggle label="Shorter box" checked={short} onChange={setShort} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Press onClick={() => add(1)}>Add 1</Press>
        <Press onClick={() => add(100)}>Add 100</Press>
        <Press
          onClick={() => {
            setErrors((all) => [...all, last + 1]);
            add(1);
          }}
        >
          Add an error
        </Press>
        <Press
          onClick={() =>
            setRange((range) => ({ ...range, first: range.first - 20 }))
          }
        >
          Add 20 above
        </Press>
        <Press
          onClick={() =>
            setRange((range) => ({ ...range, first: range.first + 10 }))
          }
        >
          Drop the oldest 10
        </Press>
        <Press onClick={() => setWords(words + 12)}>Grow the last row</Press>
        <Press
          onClick={() => {
            setRange((range) => ({ first: range.last + 1, last: range.last }));
            setWords(1);
          }}
        >
          Clear
        </Press>
      </div>
      <p className="text-butterui-muted text-sm">Last event: {log}</p>

      <div className="grid max-w-4xl gap-x-8 gap-y-6 sm:grid-cols-2">
        <Variant note="Only the required props.">
          <Live {...shared} aria-label="Default" />
        </Variant>
        <Variant note="Starts at the top.">
          <Live
            {...shared}
            aria-label="Starts at the top"
            defaultFollowing={false}
          />
        </Variant>
        <Variant note="A restyled pill.">
          <Live
            {...shared}
            aria-label="Restyled pill"
            pill={<FollowTailPill className="rounded-none" />}
          />
        </Variant>
        <Variant note="Own words in the pill.">
          <Live {...shared} aria-label="Own words" pill="Latest" />
        </Variant>
        <Variant note="No pill. Scroll to the end to follow again.">
          <Live {...shared} aria-label="No pill" pill={false} />
        </Variant>
        <Variant note="A “New” line above the first row people missed. Press “Show the line”, then the pill.">
          <Live {...shared} ref={line} aria-label="Divider" divider />
          <Press onClick={showLine}>Show the line</Press>
        </Variant>
        <Variant note="Stops at the start of a long row. Press “Grow the last row” a few times.">
          <Live {...shared} aria-label="Stops at long rows" stopAtLongRows />
        </Variant>
        <Variant note="Long lines scroll sideways, and the pill stays in the middle.">
          <Live
            {...shared}
            aria-label="Long lines"
            contentClassName="w-max min-w-full whitespace-nowrap"
          />
        </Variant>
      </div>
    </div>
  );
}

type LiveProps = FollowTailProps & {
  ref?: Ref<HTMLElement>;
  rows: number[];
  errors: number[];
  words: number;
  contentClassName?: string;
};

function Live({
  rows,
  errors,
  words,
  contentClassName = "",
  ...props
}: LiveProps) {
  return (
    <FollowTail {...props}>
      <FollowTailContent
        aria-live="off"
        className={`flex flex-col gap-2 p-4 text-sm ${contentClassName}`}
      >
        {rows.map((row, index) => (
          <p
            key={row}
            data-important={errors.includes(row) ? "error" : undefined}
            className={errors.includes(row) ? "text-butterui-danger" : ""}
          >
            Row {row}
            {errors.includes(row) && " failed"}
            {index === rows.length - 1 && " and more words".repeat(words)}
          </p>
        ))}
      </FollowTailContent>
    </FollowTail>
  );
}

function Variant({ note, children }: { note: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {children}
      <p className="text-butterui-muted text-xs">{note}</p>
    </div>
  );
}

function Press({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 cursor-pointer rounded-(--butterui-radius) border border-butterui-border bg-butterui-surface px-3 text-sm focus-visible:outline-2 focus-visible:outline-butterui-ring"
    >
      {children}
    </button>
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
      />
      {label}
    </label>
  );
}
